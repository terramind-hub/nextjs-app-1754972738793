import { Account, Transaction, Budget, Category, SavingsGoal } from '@/types/finance';

// DATA_SHAPES_USED:
// - Account: { id: string, name: string, type: 'checking' | 'savings' | 'credit' | 'investment', balance: number, currency: string }
// - Transaction: { id: string, accountId: string, amount: number, description: string, category: string, date: string, type: 'income' | 'expense' }
// - Budget: { id: string, category: string, amount: number, spent: number, period: 'monthly' | 'weekly' | 'yearly', startDate: string, endDate: string }
// - Category: { id: string, name: string, type: 'income' | 'expense', color: string, icon: string }
// - SavingsGoal: { id: string, name: string, targetAmount: number, currentAmount: number, targetDate: string, description?: string }
// WHERE DEFINED: '@/types/finance'

// Sample accounts for demo purposes
export const accounts: Account[] = [
  {
    id: 'acc-1',
    name: 'Main Checking',
    type: 'checking',
    balance: 5420.50,
    currency: 'USD'
  },
  {
    id: 'acc-2',
    name: 'Emergency Savings',
    type: 'savings',
    balance: 12500.00,
    currency: 'USD'
  },
  {
    id: 'acc-3',
    name: 'Credit Card',
    type: 'credit',
    balance: -1250.75,
    currency: 'USD'
  },
  {
    id: 'acc-4',
    name: 'Investment Portfolio',
    type: 'investment',
    balance: 25000.00,
    currency: 'USD'
  }
];

// Sample transactions for demo purposes
export const transactions: Transaction[] = [
  {
    id: 'txn-1',
    accountId: 'acc-1',
    amount: -85.50,
    description: 'Grocery Store',
    category: 'groceries',
    date: '2024-01-15',
    type: 'expense'
  },
  {
    id: 'txn-2',
    accountId: 'acc-1',
    amount: 3200.00,
    description: 'Salary Deposit',
    category: 'salary',
    date: '2024-01-15',
    type: 'income'
  },
  {
    id: 'txn-3',
    accountId: 'acc-1',
    amount: -45.00,
    description: 'Gas Station',
    category: 'transportation',
    date: '2024-01-14',
    type: 'expense'
  },
  {
    id: 'txn-4',
    accountId: 'acc-3',
    amount: -120.00,
    description: 'Restaurant Dinner',
    category: 'dining',
    date: '2024-01-13',
    type: 'expense'
  },
  {
    id: 'txn-5',
    accountId: 'acc-1',
    amount: -1200.00,
    description: 'Rent Payment',
    category: 'housing',
    date: '2024-01-01',
    type: 'expense'
  },
  {
    id: 'txn-6',
    accountId: 'acc-2',
    amount: 500.00,
    description: 'Emergency Fund Transfer',
    category: 'savings',
    date: '2024-01-01',
    type: 'income'
  },
  {
    id: 'txn-7',
    accountId: 'acc-1',
    amount: -75.25,
    description: 'Electric Bill',
    category: 'utilities',
    date: '2024-01-12',
    type: 'expense'
  },
  {
    id: 'txn-8',
    accountId: 'acc-1',
    amount: -35.00,
    description: 'Coffee Shop',
    category: 'dining',
    date: '2024-01-11',
    type: 'expense'
  }
];

// Sample budgets for demo purposes
export const budgets: Budget[] = [
  {
    id: 'budget-1',
    category: 'groceries',
    amount: 400.00,
    spent: 285.50,
    period: 'monthly',
    startDate: '2024-01-01',
    endDate: '2024-01-31'
  },
  {
    id: 'budget-2',
    category: 'dining',
    amount: 200.00,
    spent: 155.00,
    period: 'monthly',
    startDate: '2024-01-01',
    endDate: '2024-01-31'
  },
  {
    id: 'budget-3',
    category: 'transportation',
    amount: 150.00,
    spent: 45.00,
    period: 'monthly',
    startDate: '2024-01-01',
    endDate: '2024-01-31'
  },
  {
    id: 'budget-4',
    category: 'utilities',
    amount: 200.00,
    spent: 75.25,
    period: 'monthly',
    startDate: '2024-01-01',
    endDate: '2024-01-31'
  },
  {
    id: 'budget-5',
    category: 'entertainment',
    amount: 100.00,
    spent: 0.00,
    period: 'monthly',
    startDate: '2024-01-01',
    endDate: '2024-01-31'
  }
];

// Sample categories for demo purposes
export const categories: Category[] = [
  {
    id: 'cat-1',
    name: 'Groceries',
    type: 'expense',
    color: '#10b981',
    icon: '🛒'
  },
  {
    id: 'cat-2',
    name: 'Dining',
    type: 'expense',
    color: '#f59e0b',
    icon: '🍽️'
  },
  {
    id: 'cat-3',
    name: 'Transportation',
    type: 'expense',
    color: '#3b82f6',
    icon: '🚗'
  },
  {
    id: 'cat-4',
    name: 'Housing',
    type: 'expense',
    color: '#8b5cf6',
    icon: '🏠'
  },
  {
    id: 'cat-5',
    name: 'Utilities',
    type: 'expense',
    color: '#ef4444',
    icon: '⚡'
  },
  {
    id: 'cat-6',
    name: 'Entertainment',
    type: 'expense',
    color: '#ec4899',
    icon: '🎬'
  },
  {
    id: 'cat-7',
    name: 'Healthcare',
    type: 'expense',
    color: '#06b6d4',
    icon: '🏥'
  },
  {
    id: 'cat-8',
    name: 'Salary',
    type: 'income',
    color: '#22c55e',
    icon: '💰'
  },
  {
    id: 'cat-9',
    name: 'Freelance',
    type: 'income',
    color: '#84cc16',
    icon: '💼'
  },
  {
    id: 'cat-10',
    name: 'Investment',
    type: 'income',
    color: '#f97316',
    icon: '📈'
  },
  {
    id: 'cat-11',
    name: 'Savings',
    type: 'income',
    color: '#6366f1',
    icon: '🏦'
  }
];

// Sample savings goals for demo purposes
export const savingsGoals: SavingsGoal[] = [
  {
    id: 'goal-1',
    name: 'Emergency Fund',
    targetAmount: 15000.00,
    currentAmount: 12500.00,
    targetDate: '2024-06-01',
    description: 'Build 6 months of expenses for emergencies'
  },
  {
    id: 'goal-2',
    name: 'Vacation Fund',
    targetAmount: 3000.00,
    currentAmount: 850.00,
    targetDate: '2024-08-01',
    description: 'Save for summer vacation to Europe'
  },
  {
    id: 'goal-3',
    name: 'New Car',
    targetAmount: 25000.00,
    currentAmount: 5200.00,
    targetDate: '2025-01-01',
    description: 'Down payment for a new car'
  },
  {
    id: 'goal-4',
    name: 'Home Down Payment',
    targetAmount: 50000.00,
    currentAmount: 18500.00,
    targetDate: '2025-12-01',
    description: '20% down payment for first home'
  }
];

// Alias exports to avoid import name conflicts
export { accounts as seedAccounts };
export { transactions as seedTransactions };
export { budgets as seedBudgets };
export { categories as seedCategories };
export { savingsGoals as seedSavingsGoals };