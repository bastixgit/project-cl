import { db } from "./db";
import {
  users, trips, stops, photos, comments, likes,
  type User, type InsertUser,
  type Trip, type InsertTrip,
  type Stop, type InsertStop,
  type Photo, type InsertPhoto,
  type Comment, type InsertComment,
  type TripResponse, type StopResponse, type CommentResponse
} from "@shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Trips
  getPublicTrips(search?: string): Promise<TripResponse[]>;
  getUserTrips(userId: number): Promise<TripResponse[]>;
  getTrip(id: number, currentUserId?: number): Promise<TripResponse | undefined>;
  createTrip(trip: InsertTrip): Promise<Trip>;
  updateTrip(id: number, trip: Partial<InsertTrip>): Promise<Trip>;
  deleteTrip(id: number): Promise<void>;
  
  // Stops
  createStop(stop: InsertStop): Promise<Stop>;
  updateStop(id: number, stop: Partial<InsertStop>): Promise<Stop>;
  deleteStop(id: number): Promise<void>;
  
  // Photos
  createPhoto(photo: InsertPhoto): Promise<Photo>;
  
  // Comments
  getComments(tripId: number): Promise<CommentResponse[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  
  // Likes
  toggleLike(userId: number, tripId: number): Promise<{ liked: boolean, likeCount: number }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  // Trips
  async getPublicTrips(search?: string): Promise<TripResponse[]> {
    let query = db.select().from(trips).where(eq(trips.isPublic, true));
    if (search) {
      query = query.where(and(eq(trips.isPublic, true), sql`title ILIKE ${'%' + search + '%'}`));
    }
    const results = await query.orderBy(desc(trips.createdAt));
    
    const tripResponses: TripResponse[] = [];
    for (const trip of results) {
      const author = await this.getUser(trip.userId);
      const tripStops = await db.select().from(stops).where(eq(stops.tripId, trip.id));
      const likeCount = await db.select({ count: sql<number>`count(*)` }).from(likes).where(eq(likes.tripId, trip.id));
      tripResponses.push({ ...trip, user: author, stops: tripStops as any, likeCount: Number(likeCount[0].count) });
    }
    return tripResponses;
  }
  
  async getUserTrips(userId: number): Promise<TripResponse[]> {
    const results = await db.select().from(trips).where(eq(trips.userId, userId)).orderBy(desc(trips.createdAt));
    const tripResponses: TripResponse[] = [];
    for (const trip of results) {
      const author = await this.getUser(trip.userId);
      const tripStops = await db.select().from(stops).where(eq(stops.tripId, trip.id));
      const likeCount = await db.select({ count: sql<number>`count(*)` }).from(likes).where(eq(likes.tripId, trip.id));
      tripResponses.push({ ...trip, user: author, stops: tripStops as any, likeCount: Number(likeCount[0].count) });
    }
    return tripResponses;
  }

  async getTrip(id: number, currentUserId?: number): Promise<TripResponse | undefined> {
    const [trip] = await db.select().from(trips).where(eq(trips.id, id));
    if (!trip) return undefined;
    
    const author = await this.getUser(trip.userId);
    const tripStopsRaw = await db.select().from(stops).where(eq(stops.tripId, id)).orderBy(stops.orderIndex);
    
    const tripStops = [];
    for (const s of tripStopsRaw) {
      const stopPhotos = await db.select().from(photos).where(eq(photos.stopId, s.id));
      tripStops.push({ ...s, photos: stopPhotos });
    }
    
    const likeCount = await db.select({ count: sql<number>`count(*)` }).from(likes).where(eq(likes.tripId, id));
    
    let isLikedByCurrentUser = false;
    if (currentUserId) {
      const [like] = await db.select().from(likes).where(and(eq(likes.tripId, id), eq(likes.userId, currentUserId)));
      isLikedByCurrentUser = !!like;
    }
    
    return { ...trip, user: author, stops: tripStops, likeCount: Number(likeCount[0].count), isLikedByCurrentUser };
  }

  async createTrip(trip: InsertTrip): Promise<Trip> {
    const [newTrip] = await db.insert(trips).values(trip).returning();
    return newTrip;
  }

  async updateTrip(id: number, trip: Partial<InsertTrip>): Promise<Trip> {
    const [updatedTrip] = await db.update(trips).set(trip).where(eq(trips.id, id)).returning();
    return updatedTrip;
  }

  async deleteTrip(id: number): Promise<void> {
    await db.delete(trips).where(eq(trips.id, id));
  }

  // Stops
  async createStop(stop: InsertStop): Promise<Stop> {
    const [newStop] = await db.insert(stops).values(stop).returning();
    return newStop;
  }

  async updateStop(id: number, stop: Partial<InsertStop>): Promise<Stop> {
    const [updatedStop] = await db.update(stops).set(stop).where(eq(stops.id, id)).returning();
    return updatedStop;
  }

  async deleteStop(id: number): Promise<void> {
    await db.delete(stops).where(eq(stops.id, id));
  }

  // Photos
  async createPhoto(photo: InsertPhoto): Promise<Photo> {
    const [newPhoto] = await db.insert(photos).values(photo).returning();
    return newPhoto;
  }

  // Comments
  async getComments(tripId: number): Promise<CommentResponse[]> {
    const results = await db.select().from(comments).where(eq(comments.tripId, tripId)).orderBy(desc(comments.createdAt));
    const commentResponses: CommentResponse[] = [];
    for (const c of results) {
      const user = await this.getUser(c.userId);
      if (user) {
        commentResponses.push({ ...c, user });
      }
    }
    return commentResponses;
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }

  // Likes
  async toggleLike(userId: number, tripId: number): Promise<{ liked: boolean, likeCount: number }> {
    const [existing] = await db.select().from(likes).where(and(eq(likes.tripId, tripId), eq(likes.userId, userId)));
    if (existing) {
      await db.delete(likes).where(and(eq(likes.tripId, tripId), eq(likes.userId, userId)));
    } else {
      await db.insert(likes).values({ userId, tripId });
    }
    const likeCount = await db.select({ count: sql<number>`count(*)` }).from(likes).where(eq(likes.tripId, tripId));
    return { liked: !existing, likeCount: Number(likeCount[0].count) };
  }
}

export const storage = new DatabaseStorage();
