import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // API Routes (Optional fallback for online sync features later)
  app.get("/api/transactions", async (_req, res) => {
    const list = await storage.getTransactions();
    res.json(list);
  });

  return httpServer;
}
