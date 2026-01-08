import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { addTransaction, useBills, toggleBillPaid, useBudgets } from "@/hooks/use-finance";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

const formSchema = z.object({
  amount: z.string().min(1, "Amount is required"),
  type: z.enum(["income", "expense", "savings"]),
  category: z.string().min(1, "Category is required"),
  description: z.string().optional(),
  date: z.string(),
});

const CATEGORIES = {
  income: ["Salary", "Freelance", "Gift", "Investment", "Other"],
  expense: ["Food", "Transport", "Shopping", "Bills", "Health", "Entertainment", "Other"],
  savings: ["Emergency Fund", "Retirement", "Vacation", "Goal", "Other"],
};

export function TransactionForm({ children, defaultOpen = false }: { children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const { toast } = useToast();
  const bills = useBills();
  const budgets = useBudgets();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: "",
      type: "expense",
      category: "",
      description: "",
      date: new Date().toISOString().split("T")[0],
    },
  });

  const watchType = form.watch("type");

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const amount = parseFloat(values.amount);
      const transactionId = await addTransaction({
        amount,
        type: values.type,
        category: values.category,
        description: values.description,
        date: new Date(values.date),
        isRecurring: false,
      });

      // Automatically mark matching unpaid bills as paid
      if (values.type === "expense" && bills) {
        const matchingBill = bills.find(b => 
          !b.isPaid && 
          (b.title.toLowerCase().includes(values.category.toLowerCase()) || 
           values.category.toLowerCase().includes(b.title.toLowerCase())) &&
          Math.abs(b.amount - amount) < 0.01
        );
        
        if (matchingBill) {
          await toggleBillPaid(matchingBill.id!, true);
          toast({ title: "Bill Paid", description: `Automatically marked "${matchingBill.title}" as paid.` });
        }
      }
      
      toast({ title: "Transaction added", description: "Your record has been saved locally." });
      setOpen(false);
      form.reset();
      
      // Invalidate queries to refresh budget/bill views
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
    } catch (error) {
      toast({ title: "Error", description: "Failed to save transaction.", variant: "destructive" });
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50">
        <DialogHeader>
          <DialogTitle className="text-xl font-display">New Transaction</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="rounded-xl">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="expense">Expense</SelectItem>
                        <SelectItem value="income">Income</SelectItem>
                        <SelectItem value="savings">Savings</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-muted-foreground">₱</span>
                        <Input className="pl-7 rounded-xl" type="number" step="any" placeholder="0.00" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                  <SelectContent>
                    {watchType === "expense" ? (
                      Array.from(new Set([
                        ...CATEGORIES.expense, 
                        ...(budgets?.map(b => b.category) || []),
                        ...(bills?.map(b => b.title) || [])
                      ])).map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))
                    ) : (
                      CATEGORIES[watchType as keyof typeof CATEGORIES].map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))
                    )}
                  </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input className="rounded-xl" type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Input className="rounded-xl" placeholder="Lunch, Taxi, etc." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full rounded-xl h-12 text-base font-semibold bg-primary hover:bg-primary/90 mt-4">
              Save Transaction
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
