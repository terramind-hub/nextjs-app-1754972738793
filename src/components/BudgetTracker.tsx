'use client';

import { useState } from 'react';
import { Plus, Edit2, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import Navigation from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useFinance } from '@/hooks/useFinance';
import { cn } from '@/lib/utils';
import type { Budget, Category } from '@/types/finance';

// DATA_SHAPES_USED:
// Budget: { id: string, category: string, amount: number, period: 'monthly'|'weekly'|'yearly', spent: number }
// Category: { id: string, name: string, type: 'income'|'expense', color: string }
// Transaction: { id: string, amount: number, category: string, type: 'income'|'expense', date: string, description: string }
// DATA_DEFINED_IN: context from FinanceProvider

export default function BudgetTracker() {
  const { budgets, categories, transactions, addBudget, updateBudget, deleteBudget } = useFinance();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    period: 'monthly' as const
  });

  // NULL_SAFETY: Guard against undefined arrays and provide safe defaults
  const safeBudgets = (budgets ?? []) as Budget[];
  const safeCategories = (categories ?? []) as Category[];
  const safeTransactions = (transactions ?? []) as Transaction[];

  // Filter expense categories for budget creation
  const expenseCategories = safeCategories.filter(cat => cat.type === 'expense');

  // Calculate spent amount for each budget based on transactions
  const calculateSpent = (budget: Budget): number => {
    const now = new Date();
    let startDate: Date;

    switch (budget.period) {
      case 'weekly':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      case 'monthly':
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
    }

    const spent = safeTransactions
      .filter(transaction => 
        transaction.type === 'expense' &&
        transaction.category === budget.category &&
        new Date(transaction.date) >= startDate
      )
      .reduce((sum, transaction) => {
        const amount = Number.isFinite(transaction.amount as number) ? (transaction.amount as number) : 0;
        return sum + Math.abs(amount);
      }, 0);

    return spent;
  };

  // Calculate progress percentage with null safety
  const calculateProgress = (spent: number, budgetAmount: number): number => {
    const safeSpent = Number.isFinite(spent) ? spent : 0;
    const safeBudget = Number.isFinite(budgetAmount) && budgetAmount > 0 ? budgetAmount : 1;
    return Math.min((safeSpent / safeBudget) * 100, 100);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.category || !formData.amount) return;

    const amount = parseFloat(formData.amount);
    if (!Number.isFinite(amount) || amount <= 0) return;

    const budgetData = {
      category: formData.category,
      amount,
      period: formData.period
    };

    if (editingBudget) {
      updateBudget?.(editingBudget.id, budgetData);
    } else {
      addBudget?.(budgetData);
    }

    setFormData({ category: '', amount: '', period: 'monthly' });
    setEditingBudget(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setFormData({
      category: budget.category,
      amount: budget.amount.toString(),
      period: budget.period
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (budgetId: string) => {
    deleteBudget?.(budgetId);
  };

  const resetForm = () => {
    setFormData({ category: '', amount: '', period: 'monthly' });
    setEditingBudget(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Budget Tracker</h1>
            <p className="text-muted-foreground">
              Set and monitor your spending limits by category
            </p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Budget
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingBudget ? 'Edit Budget' : 'Create New Budget'}
                </DialogTitle>
                <DialogDescription>
                  Set a spending limit for a specific category and time period.
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="category" className="text-sm font-medium">
                    Category
                  </label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {expenseCategories.map((category) => (
                        <SelectItem key={category.id} value={category.name}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="amount" className="text-sm font-medium">
                    Budget Amount
                  </label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="0.00"
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="period" className="text-sm font-medium">
                    Period
                  </label>
                  <Select
                    value={formData.period}
                    onValueChange={(value: 'monthly' | 'weekly' | 'yearly') => 
                      setFormData(prev => ({ ...prev, period: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex gap-2 pt-4">
                  <Button type="submit" className="flex-1">
                    {editingBudget ? 'Update Budget' : 'Create Budget'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Budget Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {safeBudgets.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No budgets yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Create your first budget to start tracking your spending limits.
                </p>
                <Button onClick={() => setIsDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Budget
                </Button>
              </CardContent>
            </Card>
          ) : (
            safeBudgets.map((budget) => {
              const spent = calculateSpent(budget);
              const progress = calculateProgress(spent, budget.amount);
              const isOverBudget = spent > budget.amount;
              const remaining = Math.max(budget.amount - spent, 0);

              return (
                <Card key={budget.id} className={cn(
                  "relative",
                  isOverBudget && "border-destructive"
                )}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{budget.category}</CardTitle>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(budget)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(budget.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <CardDescription className="capitalize">
                      {budget.period} budget
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Spent</span>
                        <span className={cn(
                          "font-medium",
                          isOverBudget && "text-destructive"
                        )}>
                          ${spent.toFixed(2)} / ${budget.amount.toFixed(2)}
                        </span>
                      </div>
                      <Progress 
                        value={progress} 
                        className={cn(
                          "h-2",
                          isOverBudget && "[&>div]:bg-destructive"
                        )}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {isOverBudget ? 'Over budget' : 'Remaining'}
                      </span>
                      <div className="flex items-center gap-1">
                        {isOverBudget ? (
                          <>
                            <TrendingDown className="h-4 w-4 text-destructive" />
                            <span className="font-medium text-destructive">
                              ${(spent - budget.amount).toFixed(2)}
                            </span>
                          </>
                        ) : (
                          <>
                            <TrendingUp className="h-4 w-4 text-green-600" />
                            <span className="font-medium text-green-600">
                              ${remaining.toFixed(2)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-xs text-muted-foreground">
                      {Math.round(progress)}% of budget used
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}