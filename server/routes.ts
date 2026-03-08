import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import MemoryStore from "memorystore";
import express from "express";
import path from "path";
import fs from "fs";

declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}
declare module "express-serve-static-core" {
  interface Request {
    user?: import("@shared/schema").User;
  }
}

// Ensure uploads dir exists
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use('/uploads', express.static('uploads'));

  const SessionStore = MemoryStore(session);
  app.use(session({
    secret: process.env.SESSION_SECRET || 'roadtrip-secret',
    resave: false,
    saveUninitialized: false,
    store: new SessionStore({ checkPeriod: 86400000 })
  }));

  app.use(async (req, res, next) => {
    if (req.session?.userId) {
      req.user = await storage.getUser(req.session.userId);
    }
    next();
  });

  // Auth
  app.get(api.auth.me.path, async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    res.status(200).json(req.user);
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      let user = await storage.getUserByUsername(input.username);
      if (!user) {
        user = await storage.createUser({ username: input.username, bio: "Travel enthusiast", avatarUrl: null });
      }
      req.session.userId = user.id;
      res.status(200).json(user);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.status(200).json({ success: true });
    });
  });

  // Trips
  app.get(api.trips.listPublic.path, async (req, res) => {
    const search = req.query.search as string;
    const trips = await storage.getPublicTrips(search);
    res.status(200).json(trips);
  });

  app.get(api.trips.listMine.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    const trips = await storage.getUserTrips(req.user.id);
    res.status(200).json(trips);
  });

  app.get(api.trips.get.path, async (req, res) => {
    const trip = await storage.getTrip(Number(req.params.id), req.user?.id);
    if (!trip) return res.status(404).json({ message: "Not found" });
    res.status(200).json(trip);
  });

  app.post(api.trips.create.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    try {
      const input = api.trips.create.input.parse({ ...req.body, userId: req.user.id });
      const trip = await storage.createTrip(input);
      res.status(201).json(trip);
    } catch (e) {
      if (e instanceof z.ZodError) {
        console.error("Validation error:", e.errors[0]);
        res.status(400).json({ message: e.errors[0].message, field: e.errors[0].path.join('.'), details: e.errors[0] });
      } else {
        console.error("Create trip error:", e);
        res.status(400).json({ message: "Bad request", error: String(e) });
      }
    }
  });

  app.put(api.trips.update.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    try {
      const input = api.trips.update.input.parse(req.body);
      const trip = await storage.updateTrip(Number(req.params.id), input);
      res.status(200).json(trip);
    } catch (e) {
      res.status(400).json({ message: "Bad request" });
    }
  });

  app.delete(api.trips.delete.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    await storage.deleteTrip(Number(req.params.id));
    res.status(204).end();
  });

  app.post(api.trips.like.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    const result = await storage.toggleLike(req.user.id, Number(req.params.id));
    res.status(200).json(result);
  });

  // Stops
  app.post(api.stops.create.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    try {
      const input = api.stops.create.input.parse({ ...req.body, tripId: Number(req.params.tripId) });
      const stop = await storage.createStop(input);
      res.status(201).json(stop);
    } catch (e) {
      res.status(400).json({ message: "Bad request" });
    }
  });

  app.put(api.stops.update.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    try {
      const input = api.stops.update.input.parse(req.body);
      const stop = await storage.updateStop(Number(req.params.id), input);
      res.status(200).json(stop);
    } catch (e) {
      res.status(400).json({ message: "Bad request" });
    }
  });

  app.delete(api.stops.delete.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    await storage.deleteStop(Number(req.params.id));
    res.status(204).end();
  });

  // Photos
  const { default: multer } = await import("multer");
  const upload = multer({ dest: "uploads/" });
  
  app.post(api.photos.create.path, upload.single("image"), async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    
    const url = `/uploads/${req.file.filename}`;
    
    const photo = await storage.createPhoto({
      stopId: Number(req.params.stopId),
      url: url,
      caption: req.body.caption
    });
    
    res.status(201).json(photo);
  });

  // Comments
  app.get(api.comments.list.path, async (req, res) => {
    const comments = await storage.getComments(Number(req.params.tripId));
    res.status(200).json(comments);
  });

  app.post(api.comments.create.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    try {
      const input = api.comments.create.input.parse({ ...req.body, userId: req.user.id, tripId: Number(req.params.tripId) });
      const comment = await storage.createComment(input);
      res.status(201).json(comment);
    } catch (e) {
      res.status(400).json({ message: "Bad request" });
    }
  });

  return httpServer;
}
