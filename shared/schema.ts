import { pgTable, text, serial, integer, boolean, timestamp, doublePrecision, primaryKey } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
});

export const trips = pgTable("trips", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  coverImageUrl: text("cover_image_url"),
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const stops = pgTable("stops", {
  id: serial("id").primaryKey(),
  tripId: integer("trip_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  dateVisited: timestamp("date_visited"),
  orderIndex: integer("order_index").notNull(),
  tags: text("tags").array(),
});

export const photos = pgTable("photos", {
  id: serial("id").primaryKey(),
  stopId: integer("stop_id").notNull(),
  url: text("url").notNull(),
  caption: text("caption"),
});

export const likes = pgTable("likes", {
  userId: integer("user_id").notNull(),
  tripId: integer("trip_id").notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.userId, t.tripId] }),
}));

export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  tripId: integer("trip_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertTripSchema = createInsertSchema(trips).omit({ id: true, createdAt: true, userId: true });
export const insertStopSchema = createInsertSchema(stops).omit({ id: true });
export const insertPhotoSchema = createInsertSchema(photos).omit({ id: true });
export const insertCommentSchema = createInsertSchema(comments).omit({ id: true, createdAt: true, userId: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Trip = typeof trips.$inferSelect;
export type InsertTrip = z.infer<typeof insertTripSchema>;

export type Stop = typeof stops.$inferSelect;
export type InsertStop = z.infer<typeof insertStopSchema>;

export type Photo = typeof photos.$inferSelect;
export type InsertPhoto = z.infer<typeof insertPhotoSchema>;

export type Like = typeof likes.$inferSelect;

export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;

export type TripResponse = Trip & { 
  user?: User, 
  stops?: (Stop & { photos: Photo[] })[], 
  likeCount?: number, 
  isLikedByCurrentUser?: boolean 
};
export type StopResponse = Stop & { photos: Photo[] };
export type CommentResponse = Comment & { user: User };
