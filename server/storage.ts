import { db } from "./db";
import { transactions, budgets, type InsertTransaction, type InsertBudget } from "@shared/schema";

export interface IStorage {
  // Methods for backend compatibility (even if frontend is offline)
  getTransactions(): Promise<any[]>;
  createTransaction(t: InsertTransaction): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  async getTransactions() {
    return await db.select().from(transactions);
  }
  async createTransaction(t: InsertTransaction) {
    return await db.insert(transactions).values(t).returning();
  }
}

export const storage = new DatabaseStorage();
