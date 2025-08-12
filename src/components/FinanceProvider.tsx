'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Account, Transaction, Budget, Category, SavingsGoal } from '@/types/finance';
import { accounts as seedAccounts, transactions as seedTransactions, budgets as seedBudgets, categories as seedCategories, savingsGoals as seedSavingsGoals } from '@/lib/data';

// DATA_SHAPES_USED:
// - Account: { id: string, name: string, type: string, balance: number, currency: string }
// - Transaction: { id: string, amount: number, description: string, category: string, date: string, type: 'income' | 'expense', accountId: string }
// - Budget: { id: string, category: string, amount: number, spent: number, period: string, startDate: string, endDate: string }
// - Category: { id: string, name: string, type: 'income' | 'expense', color: string }
// - SavingsGoal: { id: string, name: string, targetAmount: number, currentAmount: number, targetDate: string, description?: string }
// WHERE DEFINED: '@/types/finance'

interface FinanceContextType {
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  categories: Category[];
  savingsGoals: SavingsGoal[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  addBudget: (budget: Omit<Budget, 'id'>) => void;
  updateBudget: (id: string, budget: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;
  addAccount: (account: Omit<Account, 'id'>) => void;
  updateAccount: (id: string, account: Partial<Account>) => void;
  deleteAccount: (id: string) => void;
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  updateSavingsGoal: (id: string, goal: Partial<SavingsGoal>) => void;
  deleteSavingsGoal: (id: string) => void;
}

const FinanceContext = createContext<FinanceContextType>({
  accounts: [],
  transactions: [],
  budgets: [],
  categories: [],
  savingsGoals: [],
  addTransaction: () => {},
  updateTransaction: () => {},
  deleteTransaction: () => {},
  addBudget: () => {},
  updateBudget: () => {},
  deleteBudget: () => {},
  addAccount: () => {},
  updateAccount: () => {},
  deleteAccount: () => {},
  addSavingsGoal: () => {},
  updateSavingsGoal: () => {},
  deleteSavingsGoal: () => {},
});

interface FinanceProviderProps {
  children: React.ReactNode;
}

function FinanceProvider({ children }: FinanceProviderProps) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      const storedAccounts = localStorage.getItem('finance-accounts');
      const storedTransactions = localStorage.getItem('finance-transactions');
      const storedBudgets = localStorage.getItem('finance-budgets');
      const storedCategories = localStorage.getItem('finance-categories');
      const storedSavingsGoals = localStorage.getItem('finance-savings-goals');

      setAccounts(storedAccounts ? JSON.parse(storedAccounts) : seedAccounts || []);
      setTransactions(storedTransactions ? JSON.parse(storedTransactions) : seedTransactions || []);
      setBudgets(storedBudgets ? JSON.parse(storedBudgets) : seedBudgets || []);
      setCategories(storedCategories ? JSON.parse(storedCategories) : seedCategories || []);
      setSavingsGoals(storedSavingsGoals ? JSON.parse(storedSavingsGoals) : seedSavingsGoals || []);
    } catch (error) {
      console.error('Error loading finance data from localStorage:', error);
      // Fallback to seed data
      setAccounts(seedAccounts || []);
      setTransactions(seedTransactions || []);
      setBudgets(seedBudgets || []);
      setCategories(seedCategories || []);
      setSavingsGoals(seedSavingsGoals || []);
    }
  }, []);

  // Save data to localStorage whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem('finance-accounts', JSON.stringify(accounts));
    } catch (error) {
      console.error('Error saving accounts to localStorage:', error);
    }
  }, [accounts]);

  useEffect(() => {
    try {
      localStorage.setItem('finance-transactions', JSON.stringify(transactions));
    } catch (error) {
      console.error('Error saving transactions to localStorage:', error);
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem('finance-budgets', JSON.stringify(budgets));
    } catch (error) {
      console.error('Error saving budgets to localStorage:', error);
    }
  }, [budgets]);

  useEffect(() => {
    try {
      localStorage.setItem('finance-categories', JSON.stringify(categories));
    } catch (error) {
      console.error('Error saving categories to localStorage:', error);
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem('finance-savings-goals', JSON.stringify(savingsGoals));
    } catch (error) {
      console.error('Error saving savings goals to localStorage:', error);
    }
  }, [savingsGoals]);

  // Transaction management
  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    };
    setTransactions(prev => [...prev, newTransaction]);

    // Update account balance
    const amount = transaction.type === 'income' ? transaction.amount : -transaction.amount;
    setAccounts(prev => prev.map(account => 
      account.id === transaction.accountId 
        ? { ...account, balance: account.balance + amount }
        : account
    ));
  };

  const updateTransaction = (id: string, updatedTransaction: Partial<Transaction>) => {
    setTransactions(prev => prev.map(transaction => 
      transaction.id === id 
        ? { ...transaction, ...updatedTransaction }
        : transaction
    ));
  };

  const deleteTransaction = (id: string) => {
    const transaction = transactions.find(t => t.id === id);
    if (transaction) {
      // Reverse the account balance change
      const amount = transaction.type === 'income' ? -transaction.amount : transaction.amount;
      setAccounts(prev => prev.map(account => 
        account.id === transaction.accountId 
          ? { ...account, balance: account.balance + amount }
          : account
      ));
    }
    setTransactions(prev => prev.filter(transaction => transaction.id !== id));
  };

  // Budget management
  const addBudget = (budget: Omit<Budget, 'id'>) => {
    const newBudget: Budget = {
      ...budget,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    };
    setBudgets(prev => [...prev, newBudget]);
  };

  const updateBudget = (id: string, updatedBudget: Partial<Budget>) => {
    setBudgets(prev => prev.map(budget => 
      budget.id === id 
        ? { ...budget, ...updatedBudget }
        : budget
    ));
  };

  const deleteBudget = (id: string) => {
    setBudgets(prev => prev.filter(budget => budget.id !== id));
  };

  // Account management
  const addAccount = (account: Omit<Account, 'id'>) => {
    const newAccount: Account = {
      ...account,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    };
    setAccounts(prev => [...prev, newAccount]);
  };

  const updateAccount = (id: string, updatedAccount: Partial<Account>) => {
    setAccounts(prev => prev.map(account => 
      account.id === id 
        ? { ...account, ...updatedAccount }
        : account
    ));
  };

  const deleteAccount = (id: string) => {
    setAccounts(prev => prev.filter(account => account.id !== id));
    // Also remove transactions for this account
    setTransactions(prev => prev.filter(transaction => transaction.accountId !== id));
  };

  // Savings goal management
  const addSavingsGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    const newGoal: SavingsGoal = {
      ...goal,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    };
    setSavingsGoals(prev => [...prev, newGoal]);
  };

  const updateSavingsGoal = (id: string, updatedGoal: Partial<SavingsGoal>) => {
    setSavingsGoals(prev => prev.map(goal => 
      goal.id === id 
        ? { ...goal, ...updatedGoal }
        : goal
    ));
  };

  const deleteSavingsGoal = (id: string) => {
    setSavingsGoals(prev => prev.filter(goal => goal.id !== id));
  };

  const contextValue: FinanceContextType = {
    accounts,
    transactions,
    budgets,
    categories,
    savingsGoals,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addBudget,
    updateBudget,
    deleteBudget,
    addAccount,
    updateAccount,
    deleteAccount,
    addSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
  };

  return (
    <FinanceContext.Provider value={contextValue}>
      {children}
    </FinanceContext.Provider>
  );
}

export default FinanceProvider;
export { FinanceContext };