import { useState } from "react";
import { useBills, addBill, toggleBillPaid, deleteBill } from "@/hooks/use-finance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Calendar, CheckCircle2 } from "lucide-react";
import { format, isPast, isToday } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { clsx } from "clsx";
import { useToast } from "@/hooks/use-toast";

export default function Bills() {
  const bills = useBills();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || !dueDate) return;
    
    await addBill({
      title,
      amount: parseFloat(amount),
      dueDate: new Date(dueDate),
      isPaid: false
    });
    
    setTitle("");
    setAmount("");
    setDueDate("");
    setIsOpen(false);
    toast({ title: "Reminder Set", description: `Reminder for ${title} added.` });
  };

  const handleDelete = async (id: number) => {
    if (confirm("Remove this bill reminder?")) {
      await deleteBill(id);
    }
  };

  return (
    <div className="pb-24 pt-8 px-4 max-w-lg mx-auto min-h-screen bg-background">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-display font-bold">Upcoming Bills</h1>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button size="icon" className="rounded-full h-10 w-10 shadow-lg bg-primary text-primary-foreground">
              <Plus className="w-5 h-5" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border">
            <DialogHeader>
              <DialogTitle>Add Bill Reminder</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Bill Title</Label>
                <Input 
                  placeholder="Rent, Internet, etc." 
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="rounded-xl"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Amount Due ($)</Label>
                <Input 
                  type="number"
                  placeholder="0.00" 
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="rounded-xl"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Input 
                  type="date"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  className="rounded-xl"
                  required
                />
              </div>
              <Button type="submit" className="w-full rounded-xl mt-4">Save Reminder</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {bills?.map((bill, i) => {
            const isOverdue = !bill.isPaid && isPast(new Date(bill.dueDate)) && !isToday(new Date(bill.dueDate));
            const dueToday = !bill.isPaid && isToday(new Date(bill.dueDate));
            
            return (
              <motion.div
                key={bill.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, height: 0 }}
                className={clsx(
                  "p-4 rounded-2xl border transition-all duration-300 relative group overflow-hidden",
                  bill.isPaid ? "bg-muted/30 border-transparent opacity-60" : "bg-card border-border shadow-sm",
                  isOverdue && "border-destructive/50 bg-destructive/5"
                )}
              >
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => toggleBillPaid(bill.id!, !bill.isPaid)}
                    className={clsx(
                      "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                      bill.isPaid ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/30 hover:border-primary"
                    )}
                  >
                    {bill.isPaid && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                  
                  <div className="flex-1 min-w-0">
                    <p className={clsx("font-medium truncate", bill.isPaid && "line-through text-muted-foreground")}>{bill.title}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <Calendar className="w-3 h-3" />
                      <span className={clsx(
                        isOverdue && "text-destructive font-bold",
                        dueToday && "text-amber-500 font-bold"
                      )}>
                        {isOverdue ? "Overdue" : dueToday ? "Due Today" : format(new Date(bill.dueDate), 'MMM dd')}
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-mono font-bold">${bill.amount.toFixed(2)}</p>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                  onClick={() => handleDelete(bill.id!)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            );
          })}
        </AnimatePresence>
        
        {(!bills || bills.length === 0) && (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-sm">No upcoming bills.</p>
          </div>
        )}
      </div>
    </div>
  );
}
