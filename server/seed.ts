import { db } from "./db";
import { users, trips, stops } from "@shared/schema";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");
  const userCount = await db.select({ count: sql<number>`count(*)` }).from(users);
  
  if (Number(userCount[0].count) === 0) {
    const [user1] = await db.insert(users).values({
      username: "alice_explorer",
      bio: "Love mountains and oceans",
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alice"
    }).returning();

    const [trip1] = await db.insert(trips).values({
      userId: user1.id,
      title: "California Coastal Drive",
      description: "Driving down Highway 1 from SF to LA.",
      startDate: new Date("2023-06-01"),
      endDate: new Date("2023-06-07"),
      coverImageUrl: "https://images.unsplash.com/photo-1506057213367-028a17ec52e5?auto=format&fit=crop&q=80&w=1000",
      isPublic: true
    }).returning();

    await db.insert(stops).values({
      tripId: trip1.id,
      title: "Golden Gate Bridge",
      description: "Started our journey here. Beautiful foggy morning.",
      lat: 37.8199,
      lng: -122.4783,
      dateVisited: new Date("2023-06-01T10:00:00Z"),
      orderIndex: 0,
      tags: ["scenic", "landmark"]
    });

    await db.insert(stops).values({
      tripId: trip1.id,
      title: "Big Sur",
      description: "The views are incredible. Stopped for lunch.",
      lat: 36.2704,
      lng: -121.8081,
      dateVisited: new Date("2023-06-02T13:00:00Z"),
      orderIndex: 1,
      tags: ["scenic", "nature"]
    });

    console.log("Database seeded successfully!");
  } else {
    console.log("Database already has data. Skipping seed.");
  }
}

seed().catch(console.error);