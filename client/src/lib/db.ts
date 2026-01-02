import Dexie, { type Table } from 'dexie';

export interface Transaction {
  id?: number;
  amount: number;
  type: 'income' | 'expense' | 'savings';
  category: string;
  description?: string;
  date: Date;
  isRecurring: boolean;
}

export interface Budget {
  id?: number;
  category: string;
  limit: number;
  period: 'daily' | 'weekly' | 'monthly';
}

export interface Bill {
  id?: number;
  title: string;
  amount: number;
  dueDate: Date;
  isPaid: boolean;
}

export class FinanceDatabase extends Dexie {
  transactions!: Table<Transaction>;
  budgets!: Table<Budget>;
  bills!: Table<Bill>;

  constructor() {
    super('FinanceDB');
    this.version(1).stores({
      transactions: '++id, type, category, date',
      budgets: '++id, category',
      bills: '++id, dueDate, isPaid'
    });
  }
}

export const db = new FinanceDatabase();
