import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { db } from "@/lib/db";
import { Moon, Sun, Download, Upload, Trash2, Database } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { clsx } from "clsx";

export default function Settings() {
  const { toast } = useToast();
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    // Check initial theme
    if (document.documentElement.classList.contains("dark")) {
      setTheme("dark");
    }
  }, []);

  const toggleTheme = (checked: boolean) => {
    const newTheme = checked ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.classList.toggle("dark", checked);
  };

  const exportData = async () => {
    try {
      const data = {
        transactions: await db.transactions.toArray(),
        budgets: await db.budgets.toArray(),
        bills: await db.bills.toArray(),
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `finance_backup_${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({ title: "Success", description: "Data exported successfully." });
    } catch (e) {
      toast({ title: "Error", description: "Failed to export data.", variant: "destructive" });
    }
  };

  const importData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      
      if (confirm("This will overwrite your current data. Continue?")) {
        await db.transaction('rw', db.transactions, db.budgets, db.bills, async () => {
          await db.transactions.clear();
          await db.budgets.clear();
          await db.bills.clear();
          
          if (data.transactions) await db.transactions.bulkAdd(data.transactions);
          if (data.budgets) await db.budgets.bulkAdd(data.budgets);
          if (data.bills) await db.bills.bulkAdd(data.bills);
        });
        
        toast({ title: "Success", description: "Data imported successfully." });
        window.location.reload();
      }
    } catch (e) {
      toast({ title: "Error", description: "Invalid backup file.", variant: "destructive" });
    }
  };

  const clearData = async () => {
    if (confirm("ARE YOU SURE? This will permanently delete ALL data. This cannot be undone.")) {
      await db.delete();
      window.location.reload();
    }
  };

  return (
    <div className="pb-24 pt-8 px-4 max-w-lg mx-auto min-h-screen bg-background">
      <h1 className="text-3xl font-display font-bold mb-8">Settings</h1>

      <div className="space-y-6">
        {/* Appearance */}
        <section className="bg-card p-6 rounded-3xl border border-border shadow-sm">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">Appearance</h2>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-xl text-primary">
                {theme === "dark" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </div>
              <div>
                <Label htmlFor="dark-mode" className="text-base font-medium">Dark Mode</Label>
                <p className="text-xs text-muted-foreground">Adjust display for low light</p>
              </div>
            </div>
            <Switch 
              id="dark-mode" 
              checked={theme === "dark"} 
              onCheckedChange={toggleTheme} 
            />
          </div>
        </section>

        {/* Data Management */}
        <section className="bg-card p-6 rounded-3xl border border-border shadow-sm">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">Data Management</h2>
          <div className="space-y-4">
            <Button variant="outline" className="w-full justify-start h-12 rounded-xl" onClick={exportData}>
              <Download className="w-4 h-4 mr-3" />
              Backup Data (JSON)
            </Button>
            
            <div className="relative">
              <Button variant="outline" className="w-full justify-start h-12 rounded-xl">
                <Upload className="w-4 h-4 mr-3" />
                Import Backup
              </Button>
              <input 
                type="file" 
                accept=".json"
                onChange={importData}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>

            <div className="pt-4 border-t border-border mt-4">
              <Button variant="ghost" className="w-full justify-start h-12 rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10" onClick={clearData}>
                <Trash2 className="w-4 h-4 mr-3" />
                Reset App & Clear Data
              </Button>
            </div>
          </div>
        </section>

        {/* Info */}
        <div className="text-center pt-8">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-muted mb-4">
            <Database className="w-6 h-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium">Offline Finance Tracker</p>
          <p className="text-xs text-muted-foreground mt-1">Version 1.0.0 • Local Storage Only</p>
        </div>
      </div>
    </div>
  );
}
