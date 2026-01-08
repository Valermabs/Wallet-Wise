import { useState } from "react";
import { motion } from "framer-motion";
import { useMonthlyStats, useTransactions } from "@/hooks/use-finance";
import { format, addMonths, subMonths } from "date-fns";
import { Plus, TrendingDown, TrendingUp, Wallet, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { TransactionForm } from "@/components/TransactionForm";
import { clsx } from "clsx";

export default function Home() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const stats = useMonthlyStats(currentDate);
  const transactions = useTransactions({ limit: 5 });

  const chartData = [
    { name: 'Income', value: stats?.income || 0, color: 'hsl(142 71% 45%)' },
    { name: 'Expense', value: stats?.expense || 0, color: 'hsl(340 82% 52%)' },
    { name: 'Savings', value: stats?.savings || 0, color: 'hsl(45 93% 47%)' },
  ].filter(d => d.value > 0);

  const nextMonth = () => setCurrentDate(prev => addMonths(prev, 1));
  const prevMonth = () => setCurrentDate(prev => subMonths(prev, 1));

  return (
    <div className="pb-24 pt-8 px-4 max-w-lg mx-auto min-h-screen bg-background">
      <header className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={prevMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-lg font-bold font-display">{format(currentDate, 'MMMM yyyy')}</h2>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={nextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-primary" />
          </div>
        </div>
        
        <div>
          <h2 className="text-muted-foreground text-sm font-medium">Monthly Balance</h2>
          <h1 className="text-4xl font-display font-bold text-foreground mt-1">
            ₱{stats?.balance?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "0.00"}
          </h1>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card p-4 rounded-2xl border border-border shadow-sm"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 rounded-full bg-green-100 dark:bg-green-900/30">
              <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">Income</span>
          </div>
          <p className="text-xl font-bold font-display text-green-600 dark:text-green-400">
            +₱{stats?.income?.toLocaleString() ?? "0"}
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card p-4 rounded-2xl border border-border shadow-sm"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 rounded-full bg-rose-100 dark:bg-rose-900/30">
              <TrendingDown className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">Expenses</span>
          </div>
          <p className="text-xl font-bold font-display text-rose-600 dark:text-rose-400">
            -₱{stats?.expense?.toLocaleString() ?? "0"}
          </p>
        </motion.div>
      </div>

      {/* Chart Section */}
      {chartData.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-8 p-6 bg-card rounded-3xl border border-border shadow-sm flex flex-col items-center"
        >
          <h3 className="text-lg font-bold font-display w-full mb-4">Overview</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(value: number) => `₱${value.toLocaleString()}`}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-4">
            {chartData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-muted-foreground">{item.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Recent Transactions */}
      <div className="mb-20">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold font-display">Recent Activity</h3>
          <Link href="/transactions" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
            See All <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="space-y-3">
          {transactions?.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center justify-between p-4 bg-card rounded-2xl border border-border/50 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className={clsx(
                  "w-10 h-10 rounded-full flex items-center justify-center text-lg",
                  t.type === 'income' ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                  t.type === 'expense' ? "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" :
                  "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                )}>
                  {t.type === 'income' ? '↓' : t.type === 'expense' ? '↑' : '⟲'}
                </div>
                <div>
                  <p className="font-medium text-foreground">{t.category}</p>
                  <p className="text-xs text-muted-foreground">{t.description || format(new Date(t.date), 'MMM dd, yyyy')}</p>
                </div>
              </div>
              <span className={clsx(
                "font-bold font-mono",
                t.type === 'income' ? "text-green-600" : "text-foreground"
              )}>
                {t.type === 'income' ? '+' : '-'}₱{t.amount.toFixed(2)}
              </span>
            </motion.div>
          ))}
          
          {(!transactions || transactions.length === 0) && (
            <div className="text-center py-12 bg-muted/30 rounded-3xl border border-dashed border-border">
              <p className="text-muted-foreground text-sm">No transactions yet</p>
            </div>
          )}
        </div>
      </div>

      {/* FAB */}
      <div className="fixed bottom-24 right-4 sm:right-[max(1rem,calc(50vw-15rem))]">
        <TransactionForm>
          <Button 
            size="icon" 
            className="h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:scale-105 hover:bg-primary transition-all duration-300"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </TransactionForm>
      </div>
    </div>
  );
}
