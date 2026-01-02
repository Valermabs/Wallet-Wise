import { useTransactions, deleteTransaction } from "@/hooks/use-finance";
import { format, isSameDay } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clsx } from "clsx";
import { useToast } from "@/hooks/use-toast";

export default function Transactions() {
  const transactions = useTransactions();
  const { toast } = useToast();

  const grouped = transactions?.reduce((groups, t) => {
    const date = format(new Date(t.date), 'yyyy-MM-dd');
    if (!groups[date]) groups[date] = [];
    groups[date].push(t);
    return groups;
  }, {} as Record<string, typeof transactions>);

  const sortedDates = Object.keys(grouped || {}).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this transaction?")) {
      await deleteTransaction(id);
      toast({ title: "Deleted", description: "Transaction removed." });
    }
  };

  return (
    <div className="pb-24 pt-8 px-4 max-w-lg mx-auto min-h-screen bg-background">
      <h1 className="text-3xl font-display font-bold mb-8">History</h1>

      <div className="space-y-8">
        {sortedDates.map((date) => (
          <div key={date}>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-1">
              {isSameDay(new Date(date), new Date()) ? 'Today' : format(new Date(date), 'MMM dd, yyyy')}
            </h2>
            
            <div className="space-y-3">
              <AnimatePresence>
                {grouped![date]?.map((t) => (
                  <motion.div
                    key={t.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="group relative flex items-center justify-between p-4 bg-card rounded-2xl border border-border/50 shadow-sm hover:border-primary/20 transition-colors overflow-hidden"
                  >
                    <div className="flex items-center gap-4">
                      <div className={clsx(
                        "w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0",
                        t.type === 'income' ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                        t.type === 'expense' ? "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" :
                        "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                      )}>
                        {t.type === 'income' ? '↓' : t.type === 'expense' ? '↑' : '⟲'}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate pr-4">{t.category}</p>
                        {t.description && <p className="text-xs text-muted-foreground truncate pr-4">{t.description}</p>}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <span className={clsx(
                        "font-bold font-mono",
                        t.type === 'income' ? "text-green-600" : "text-foreground"
                      )}>
                        {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                      </span>
                      
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleDelete(t.id!)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        ))}

        {(!transactions || transactions.length === 0) && (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Receipt className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No transactions</h3>
            <p className="text-muted-foreground text-sm">Start adding your expenses to see them here.</p>
          </div>
        )}
      </div>
    </div>
  );
}

import { Receipt } from "lucide-react";
