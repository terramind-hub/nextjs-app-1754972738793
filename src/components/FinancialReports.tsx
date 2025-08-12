'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, subDays, subWeeks, subMonths, subQuarters, subYears, startOfDay, endOfDay, isWithinInterval } from 'date-fns';
import Navigation from '@/components/Navigation';
import { useFinance } from '@/hooks/useFinance';
import { cn } from '@/lib/utils';
import { Transaction, Category, Budget } from '@/types/finance';

// DATA_SHAPES_USED:
// Transaction: { id: string, amount: number, description: string, category: string, type: 'income'|'expense', date: Date, account?: string }
// Category: { id: string, name: string, type: 'income'|'expense', color?: string, budget?: number }
// Budget: { id: string, categoryId: string, amount: number, period: 'monthly'|'yearly', spent?: number }
// DATA_DEFINED_IN: context from FinanceProvider via useFinance hook

// Helper function to safely format currency
const formatCurrency = (amount: number): string => {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(safeAmount);
};

// Helper function to safely format percentage
const formatPercentage = (value: number): string => {
  const safeValue = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
  return `${safeValue.toFixed(1)}%`;
};

// Chart colors
const CHART_COLORS = [
  '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00',
  '#ff00ff', '#00ffff', '#ff0000', '#0000ff', '#ffff00'
];

export default function FinancialReports() {
  const { transactions = [], categories = [], budgets = [] } = useFinance() || {};
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  // Calculate date range based on selection
  const dateRange = useMemo(() => {
    const now = new Date();
    let startDate: Date;
    
    switch (timeRange) {
      case 'week':
        startDate = subWeeks(now, 1);
        break;
      case 'month':
        startDate = subMonths(now, 1);
        break;
      case 'quarter':
        startDate = subQuarters(now, 1);
        break;
      case 'year':
        startDate = subYears(now, 1);
        break;
      default:
        startDate = subMonths(now, 1);
    }
    
    return {
      start: startOfDay(startDate),
      end: endOfDay(now)
    };
  }, [timeRange]);

  // Filter transactions by date range
  const filteredTransactions = useMemo(() => {
    return (transactions || []).filter((transaction: Transaction) => {
      const transactionDate = transaction.date instanceof Date ? transaction.date : new Date(transaction.date);
      return isWithinInterval(transactionDate, dateRange);
    });
  }, [transactions, dateRange]);

  // Income vs Expense trend data
  const trendData = useMemo(() => {
    const data: { [key: string]: { date: string; income: number; expense: number; net: number } } = {};
    
    filteredTransactions.forEach((transaction: Transaction) => {
      const date = transaction.date instanceof Date ? transaction.date : new Date(transaction.date);
      const dateKey = format(date, 'MMM dd');
      
      if (!data[dateKey]) {
        data[dateKey] = { date: dateKey, income: 0, expense: 0, net: 0 };
      }
      
      const amount = Number.isFinite(transaction.amount) ? transaction.amount : 0;
      if (transaction.type === 'income') {
        data[dateKey].income += amount;
      } else {
        data[dateKey].expense += Math.abs(amount);
      }
      data[dateKey].net = data[dateKey].income - data[dateKey].expense;
    });
    
    return Object.values(data).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [filteredTransactions]);

  // Category breakdown data
  const categoryData = useMemo(() => {
    const categoryTotals: { [key: string]: number } = {};
    
    filteredTransactions.forEach((transaction: Transaction) => {
      const amount = Number.isFinite(transaction.amount) ? Math.abs(transaction.amount) : 0;
      if (transaction.type === 'expense') {
        categoryTotals[transaction.category] = (categoryTotals[transaction.category] || 0) + amount;
      }
    });
    
    return Object.entries(categoryTotals).map(([name, value], index) => ({
      name,
      value,
      color: CHART_COLORS[index % CHART_COLORS.length]
    }));
  }, [filteredTransactions]);

  // Budget vs Actual data
  const budgetData = useMemo(() => {
    return (budgets || []).map((budget: Budget) => {
      const category = (categories || []).find((cat: Category) => cat.id === budget.categoryId);
      const spent = filteredTransactions
        .filter((t: Transaction) => t.category === category?.name && t.type === 'expense')
        .reduce((sum, t) => sum + (Number.isFinite(t.amount) ? Math.abs(t.amount) : 0), 0);
      
      const budgetAmount = Number.isFinite(budget.amount) ? budget.amount : 0;
      const spentAmount = Number.isFinite(spent) ? spent : 0;
      
      return {
        category: category?.name || 'Unknown',
        budget: budgetAmount,
        spent: spentAmount,
        remaining: Math.max(0, budgetAmount - spentAmount)
      };
    });
  }, [budgets, categories, filteredTransactions]);

  // Summary statistics
  const summary = useMemo(() => {
    const totalIncome = filteredTransactions
      .filter((t: Transaction) => t.type === 'income')
      .reduce((sum, t) => sum + (Number.isFinite(t.amount) ? t.amount : 0), 0);
    
    const totalExpenses = filteredTransactions
      .filter((t: Transaction) => t.type === 'expense')
      .reduce((sum, t) => sum + (Number.isFinite(t.amount) ? Math.abs(t.amount) : 0), 0);
    
    const netIncome = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? (netIncome / totalIncome) * 100 : 0;
    
    return {
      totalIncome: Number.isFinite(totalIncome) ? totalIncome : 0,
      totalExpenses: Number.isFinite(totalExpenses) ? totalExpenses : 0,
      netIncome: Number.isFinite(netIncome) ? netIncome : 0,
      savingsRate: Number.isFinite(savingsRate) ? Math.max(0, Math.min(100, savingsRate)) : 0
    };
  }, [filteredTransactions]);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Financial Reports</h1>
            <p className="text-muted-foreground">Analyze your financial performance and trends</p>
          </div>
          
          <Select value={timeRange} onValueChange={(value: 'week' | 'month' | 'quarter' | 'year') => setTimeRange(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Last Week</SelectItem>
              <SelectItem value="month">Last Month</SelectItem>
              <SelectItem value="quarter">Last Quarter</SelectItem>
              <SelectItem value="year">Last Year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Income</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{formatCurrency(summary.totalIncome)}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{formatCurrency(summary.totalExpenses)}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Net Income</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={cn("text-2xl font-bold", summary.netIncome >= 0 ? "text-green-600" : "text-red-600")}>
                {formatCurrency(summary.netIncome)}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Savings Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{formatPercentage(summary.savingsRate)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Income vs Expense Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Income vs Expense Trend</CardTitle>
            <CardDescription>Track your financial flow over time</CardDescription>
          </CardHeader>
          <CardContent>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis tickFormatter={(value) => formatCurrency(value)} />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend />
                  <Line type="monotone" dataKey="income" stroke="#22c55e" strokeWidth={2} name="Income" />
                  <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} name="Expenses" />
                  <Line type="monotone" dataKey="net" stroke="#3b82f6" strokeWidth={2} name="Net" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                No data available for the selected time range
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Expense Categories</CardTitle>
              <CardDescription>Breakdown of expenses by category</CardDescription>
            </CardHeader>
            <CardContent>
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  No expense data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Budget vs Actual */}
          <Card>
            <CardHeader>
              <CardTitle>Budget vs Actual</CardTitle>
              <CardDescription>Compare your spending against budgets</CardDescription>
            </CardHeader>
            <CardContent>
              {budgetData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={budgetData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis tickFormatter={(value) => formatCurrency(value)} />
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Legend />
                    <Bar dataKey="budget" fill="#3b82f6" name="Budget" />
                    <Bar dataKey="spent" fill="#ef4444" name="Spent" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  No budget data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}