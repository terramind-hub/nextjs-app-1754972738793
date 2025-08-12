/**
 * TypeScript type definitions for all finance-related entities
 * Used throughout the personal finance management application
 */

// Transaction type enum
export type TransactionType = 'income' | 'expense';

// Account interface for financial accounts
export interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
}

// Transaction interface for financial transactions
export interface Transaction {
  id: string;
  amount: number;
  description: string;
  category: string;
  type: TransactionType;
  date: string;
  accountId: string;
}

// Budget interface for budget tracking
export interface Budget {
  id: string;
  category: string;
  amount: number;
  period: 'monthly' | 'weekly' | 'yearly';
  spent: number;
}

// Category interface for expense/income categorization
export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

// Savings goal interface for tracking financial goals
export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
}

// Financial summary interface for dashboard overview
export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  netWorth: number;
  totalSavings: number;
}

// Chart data interface for financial visualization
export interface ChartData {
  name: string;
  value: number;
  color?: string;
}

// Period type for filtering and reporting
export type Period = 'week' | 'month' | 'quarter' | 'year';

// Filter interface for transaction filtering
export interface TransactionFilter {
  category?: string;
  type?: TransactionType;
  accountId?: string;
  dateFrom?: string;
  dateTo?: string;
  amountMin?: number;
  amountMax?: number;
}

// Budget status type
export type BudgetStatus = 'under' | 'on-track' | 'over';

// Extended budget interface with calculated fields
export interface BudgetWithStatus extends Budget {
  remaining: number;
  percentUsed: number;
  status: BudgetStatus;
}