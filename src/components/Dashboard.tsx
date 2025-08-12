'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useFinance } from '@/hooks/useFinance';
import { cn, formatCurrency, formatPercentage } from '@/lib/utils';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  Target,
  CreditCard,
  Wallet,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// DATA_SHAPES_USED:
// - Account: { id: string, name: string, type: 'checking' | 'savings' | 'credit', balance: number }
// - Transaction: { id: string, amount: number, category: string, description: string, date: string, type: 'income' | 'expense' }
// - Budget: { id: string, category: string, limit: number, spent: number, period: 'monthly' | 'weekly' }
// - SavingsGoal: { id: string, name: string, targetAmount: number, currentAmount: number, targetDate: string }
// DATA_DEFINED_IN: context from FinanceProvider

const EXPENSE_COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#ff00ff'];

export default function Dashboard() {
  const { 
    accounts = [], 
    transactions = [], 
    budgets = [], 
    savingsGoals = [] 
  } = useFinance();

  // Calculate financial metrics with null safety
  const totalBalance = accounts.reduce((sum, account) => {
    const balance = Number.isFinite(account?.balance) ? account.balance : 0;
    return sum + balance;
  }, 0);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const monthlyTransactions = transactions.filter(transaction => {
    if (!transaction?.date) return false;
    const transactionDate = new Date(transaction.date);
    return transactionDate.getMonth() === currentMonth && 
           transactionDate.getFullYear() === currentYear;
  });

  const monthlyIncome = monthlyTransactions
    .filter(t => t?.type === 'income')
    .reduce((sum, t) => sum + (Number.isFinite(t?.amount) ? t.amount : 0), 0);

  const monthlyExpenses = monthlyTransactions
    .filter(t => t?.type === 'expense')
    .reduce((sum, t) => sum + (Number.isFinite(t?.amount) ? t.amount : 0), 0);

  const monthlySavings = monthlyIncome - monthlyExpenses;

  // Recent transactions (last 5)
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b?.date || 0).getTime() - new Date(a?.date || 0).getTime())
    .slice(0, 5);

  // Expense breakdown by category
  const expensesByCategory = monthlyTransactions
    .filter(t => t?.type === 'expense')
    .reduce((acc, transaction) => {
      const category = transaction?.category || 'Other';
      const amount = Number.isFinite(transaction?.amount) ? transaction.amount : 0;
      acc[category] = (acc[category] || 0) + amount;
      return acc;
    }, {} as Record<string, number>);

  const expenseChartData = Object.entries(expensesByCategory).map(([category, amount]) => ({
    category,
    amount
  }));

  // Budget progress
  const budgetProgress = budgets.map(budget => {
    const spent = Number.isFinite(budget?.spent) ? budget.spent : 0;
    const limit = Number.isFinite(budget?.limit) ? budget.limit : 1;
    const percentage = Math.min((spent / limit) * 100, 100);
    
    return {
      ...budget,
      percentage,
      remaining: Math.max(limit - spent, 0)
    };
  });

  // Savings goals progress
  const savingsProgress = savingsGoals.map(goal => {
    const current = Number.isFinite(goal?.currentAmount) ? goal.currentAmount : 0;
    const target = Number.isFinite(goal?.targetAmount) ? goal.targetAmount : 1;
    const percentage = Math.min((current / target) * 100, 100);
    
    return {
      ...goal,
      percentage,
      remaining: Math.max(target - current, 0)
    };
  });

  // Monthly spending trend (last 6 months)
  const spendingTrendData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - i));
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    
    const monthTransactions = transactions.filter(t => {
      if (!t?.date) return false;
      const tDate = new Date(t.date);
      return tDate.getMonth() === date.getMonth() && 
             tDate.getFullYear() === date.getFullYear();
    });
    
    const expenses = monthTransactions
      .filter(t => t?.type === 'expense')
      .reduce((sum, t) => sum + (Number.isFinite(t?.amount) ? t.amount : 0), 0);
    
    const income = monthTransactions
      .filter(t => t?.type === 'income')
      .reduce((sum, t) => sum + (Number.isFinite(t?.amount) ? t.amount : 0), 0);
    
    return { month, expenses, income };
  });

  return (
    <div className="space-y-6">
      {/* Financial Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalBalance)}</div>
            <p className="text-xs text-muted-foreground">
              Across {accounts.length} account{accounts.length !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(monthlyIncome)}</div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(monthlyExpenses)}</div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Savings</CardTitle>
            <PiggyBank className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className={cn(
              "text-2xl font-bold",
              monthlySavings >= 0 ? "text-green-600" : "text-red-600"
            )}>
              {formatCurrency(monthlySavings)}
            </div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Spending Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle>6-Month Spending Trend</CardTitle>
            <CardDescription>Income vs Expenses over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={spendingTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip formatter={(value) => formatCurrency(value as number)} />
                <Bar dataKey="income" fill="#22c55e" name="Income" />
                <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Expense Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Expense Breakdown</CardTitle>
            <CardDescription>Spending by category this month</CardDescription>
          </CardHeader>
          <CardContent>
            {expenseChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={expenseChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="amount"
                  >
                    {expenseChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={EXPENSE_COLORS[index % EXPENSE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                No expense data for this month
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Your latest financial activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTransactions.length > 0 ? (
                recentTransactions.map((transaction) => (
                  <div key={transaction?.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={cn(
                        "p-2 rounded-full",
                        transaction?.type === 'income' ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                      )}>
                        {transaction?.type === 'income' ? (
                          <ArrowUpRight className="h-4 w-4" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{transaction?.description || 'Unknown'}</p>
                        <p className="text-sm text-muted-foreground">{transaction?.category || 'Other'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "font-medium",
                        transaction?.type === 'income' ? "text-green-600" : "text-red-600"
                      )}>
                        {transaction?.type === 'income' ? '+' : '-'}{formatCurrency(Math.abs(transaction?.amount || 0))}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {transaction?.date ? new Date(transaction.date).toLocaleDateString() : 'Unknown date'}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No recent transactions
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Budget Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Budget Progress</CardTitle>
            <CardDescription>How you're tracking against your budgets</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {budgetProgress.length > 0 ? (
                budgetProgress.map((budget) => (
                  <div key={budget?.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{budget?.category || 'Unknown'}</span>
                      <span className="text-sm text-muted-foreground">
                        {formatCurrency(budget?.spent || 0)} / {formatCurrency(budget?.limit || 0)}
                      </span>
                    </div>
                    <Progress 
                      value={budget.percentage} 
                      className={cn(
                        "h-2",
                        budget.percentage > 90 ? "bg-red-100" : budget.percentage > 75 ? "bg-yellow-100" : "bg-green-100"
                      )}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{formatPercentage(budget.percentage / 100)} used</span>
                      <span>{formatCurrency(budget.remaining)} remaining</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No budgets set up yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Savings Goals */}
      {savingsProgress.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Savings Goals</CardTitle>
            <CardDescription>Progress towards your financial goals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {savingsProgress.map((goal) => (
                <div key={goal?.id} className="space-y-3 p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Target className="h-4 w-4 text-blue-600" />
                      <span className="font-medium">{goal?.name || 'Unknown Goal'}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {goal?.targetDate ? new Date(goal.targetDate).toLocaleDateString() : 'No target date'}
                    </span>
                  </div>
                  <Progress value={goal.percentage} className="h-2" />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {formatCurrency(goal?.currentAmount || 0)} / {formatCurrency(goal?.targetAmount || 0)}
                    </span>
                    <span className="font-medium text-blue-600">
                      {formatPercentage(goal.percentage / 100)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}