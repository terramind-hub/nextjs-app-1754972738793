"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { FinanceContextType, Account, Transaction, Budget, Goal, Investment } from "@/types/finance"
import { sampleAccounts, sampleTransactions, sampleBudgets } from "@/lib/sampleData"
import { generateId } from "@/lib/utils"

const FinanceContext = createContext<FinanceContextType | undefined>(undefined)

export function useFinance() {
  const context = useContext(FinanceContext)
  if (context === undefined) {
    throw new Error("useFinance must be used within a FinanceProvider")
  }
  return context
}

interface FinanceProviderProps {
  children: React.ReactNode
}

export default function FinanceProvider({ children }: FinanceProviderProps) {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [investments, setInvestments] = useState<Investment[]>([])

  // Initialize with sample data
  useEffect(() => {
    setAccounts(sampleAccounts)
    setTransactions(sampleTransactions)
    setBudgets(sampleBudgets)
    setGoals([])
    setInvestments([])
  }, [])

  // Transaction management
  const addTransaction = (transaction: Omit<Transaction, "id">) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: generateId(),
    }
    setTransactions(prev => [newTransaction, ...prev])
  }

  const updateTransaction = (id: string, updatedTransaction: Partial<Transaction>) => {
    setTransactions(prev =>
      prev.map(transaction =>
        transaction.id === id ? { ...transaction, ...updatedTransaction } : transaction
      )
    )
  }

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(transaction => transaction.id !== id))
  }

  // Budget management
  const addBudget = (budget: Omit<Budget, "id">) => {
    const newBudget: Budget = {
      ...budget,
      id: generateId(),
    }
    setBudgets(prev => [...prev, newBudget])
  }

  const updateBudget = (id: string, updatedBudget: Partial<Budget>) => {
    setBudgets(prev =>
      prev.map(budget =>
        budget.id === id ? { ...budget, ...updatedBudget } : budget
      )
    )
  }

  const deleteBudget = (id: string) => {
    setBudgets(prev => prev.filter(budget => budget.id !== id))
  }

  // Goal management
  const addGoal = (goal: Omit<Goal, "id">) => {
    const newGoal: Goal = {
      ...goal,
      id: generateId(),
    }
    setGoals(prev => [...prev, newGoal])
  }

  const updateGoal = (id: string, updatedGoal: Partial<Goal>) => {
    setGoals(prev =>
      prev.map(goal =>
        goal.id === id ? { ...goal, ...updatedGoal } : goal
      )
    )
  }

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(goal => goal.id !== id))
  }

  const value: FinanceContextType = {
    accounts,
    transactions,
    budgets,
    goals,
    investments,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addBudget,
    updateBudget,
    deleteBudget,
    addGoal,
    updateGoal,
    deleteGoal,
  }

  return (
    <FinanceContext.Provider value={value}>
      {children}
    </FinanceContext.Provider>
  )
}