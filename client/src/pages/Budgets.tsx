import { useState } from "react";
import { useBudgets, useBudgetProgress, addBudget, deleteBudget } from "@/hooks/use-finance";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { clsx } from "clsx";

export default function Budgets() {
  const budgets = useBudgetProgress();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  
  // Simple form state
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState("");
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("monthly");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !limit) return;
    
    await addBudget({
      category,
      limit: parseFloat(limit),
      period
    });
    
    setCategory("");
    setLimit("");
    setIsOpen(false);
    toast({ title: "Budget Created", description: `Budget for ${category} added.` });
  };

  const handleDelete = async (id: number) => {
    if (confirm("Delete this budget?")) {
      await deleteBudget(id);
      toast({ title: "Deleted", description: "Budget removed." });
    }
  };

  return (
    <div className="pb-24 pt-8 px-4 max-w-lg mx-auto min-h-screen bg-background">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-display font-bold">Budgets</h1>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" />
              New Budget
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border">
            <DialogHeader>
              <DialogTitle>Create Budget Goal</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Input 
                  placeholder="e.g. Food, Transport" 
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="rounded-xl"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Limit Amount (₱)</Label>
                <Input 
                  type="number"
                  placeholder="500.00" 
                  value={limit}
                  onChange={e => setLimit(e.target.value)}
                  className="rounded-xl"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Period</Label>
                <Select value={period} onValueChange={(v: any) => setPeriod(v)}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full rounded-xl mt-4">Save Budget</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        <AnimatePresence>
          {budgets?.map((budget, i) => {
            const isOverBudget = budget.spent > budget.limit;
            const percent = Math.min((budget.spent / budget.limit) * 100, 100);
            
            return (
              <motion.div
                key={budget.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.1 }}
                className="bg-card p-6 rounded-3xl border border-border shadow-sm relative overflow-hidden group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg">{budget.category}</h3>
                    <p className="text-xs text-muted-foreground capitalize">{budget.period} Limit</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-lg">₱{budget.spent.toFixed(0)} <span className="text-muted-foreground text-sm font-sans font-normal">/ ₱{budget.limit}</span></p>
                    {isOverBudget && (
                      <div className="flex items-center gap-1 text-xs text-destructive mt-1 justify-end">
                        <AlertCircle className="w-3 h-3" />
                        <span>Over budget</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={clsx(
                      "absolute top-0 left-0 h-full rounded-full transition-colors",
                      isOverBudget ? "bg-destructive" : "bg-primary"
                    )}
                  />
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-4 right-4 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleDelete(budget.id!)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            );
          })}
        </AnimatePresence>
        
        {(!budgets || budgets.length === 0) && (
          <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border">
            <p className="text-muted-foreground">No budgets set. Create one to track your spending.</p>
          </div>
        )}
      </div>
    </div>
  );
}
