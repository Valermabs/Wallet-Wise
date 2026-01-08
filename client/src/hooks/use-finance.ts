import { useLiveQuery } from "dexie-react-hooks";
import { db, type Transaction, type Budget, type Bill } from "@/lib/db";
import { startOfMonth, endOfMonth, isSameDay, startOfWeek, endOfWeek, isWithinInterval } from "date-fns";

// === Transactions ===
export function useTransactions(options?: { limit?: number; date?: Date }) {
  return useLiveQuery(async () => {
    let collection = db.transactions.orderBy("date").reverse();
    
    if (options?.date) {
      // Very basic filtering for same day if needed
      // In a real app, you'd use range queries
      const items = await collection.toArray();
      return items.filter(t => isSameDay(new Date(t.date), options.date!));
    }

    if (options?.limit) {
      return await collection.limit(options.limit).toArray();
    }
    
    return await collection.toArray();
  }, [options?.limit, options?.date]);
}

export function useMonthlyStats(date: Date = new Date()) {
  return useLiveQuery(async () => {
    // We want to calculate stats for the specific month of the provided date
    const start = startOfMonth(date);
    const end = endOfMonth(date);
    
    const transactions = await db.transactions
      .where('date')
      .between(start, end, true, true)
      .toArray();

    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + Number(t.amount), 0);

    const expense = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + Number(t.amount), 0);
      
    const savings = transactions
      .filter(t => t.type === 'savings')
      .reduce((acc, t) => acc + Number(t.amount), 0);

    // For balance, we should probably consider all transactions up to the end of this month
    // but the request is specifically about "other month for advance payment"
    // so we'll stick to monthly stats for now.
    return { 
      income: Number(income.toFixed(2)), 
      expense: Number(expense.toFixed(2)), 
      savings: Number(savings.toFixed(2)), 
      balance: Number((income - expense - savings).toFixed(2)) 
    };
  }, [date.getMonth(), date.getFullYear()]);
}

export async function addTransaction(transaction: Omit<Transaction, 'id'>) {
  return await db.transactions.add(transaction);
}

export async function deleteTransaction(id: number) {
  return await db.transactions.delete(id);
}

// === Budgets ===
export function useBudgets() {
  return useLiveQuery(() => db.budgets.toArray());
}

export function useBudgetProgress() {
  return useLiveQuery(async () => {
    const budgets = await db.budgets.toArray();
    const now = new Date();
    
    const progress = await Promise.all(budgets.map(async (budget) => {
      let start, end;
      
      if (budget.period === 'daily') {
        start = new Date(now.setHours(0,0,0,0));
        end = new Date(now.setHours(23,59,59,999));
      } else if (budget.period === 'weekly') {
        start = startOfWeek(now);
        end = endOfWeek(now);
      } else {
        start = startOfMonth(now);
        end = endOfMonth(now);
      }

      const spent = await db.transactions
        .where('date')
        .between(start, end, true, true)
        .filter(t => t.type === 'expense' && t.category.toLowerCase() === budget.category.toLowerCase())
        .toArray();
        
      const totalSpent = Number(spent.reduce((acc, t) => acc + Number(t.amount), 0).toFixed(2));
      
      return {
        ...budget,
        spent: totalSpent,
        percentage: Math.min((totalSpent / budget.limit) * 100, 100)
      };
    }));
    
    return progress;
  });
}

export async function addBudget(budget: Omit<Budget, 'id'>) {
  return await db.budgets.add(budget);
}

export async function deleteBudget(id: number) {
  return await db.budgets.delete(id);
}

// === Bills ===
export function useBills() {
  return useLiveQuery(() => db.bills.orderBy('dueDate').toArray());
}

export async function addBill(bill: Omit<Bill, 'id'>) {
  return await db.bills.add(bill);
}

export async function toggleBillPaid(id: number, isPaid: boolean) {
  return await db.bills.update(id, { isPaid });
}

export async function deleteBill(id: number) {
  return await db.bills.delete(id);
}
