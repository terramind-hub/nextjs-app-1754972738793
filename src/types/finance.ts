export interface Account {
  id: string
  name: string
  type: "checking" | "savings" | "credit" | "investment" | "loan"
  balance: number
  currency: string
  institution?: string
  lastUpdated: string
}

export interface Transaction {
  id: string
  accountId: string
  amount: number
  type: "income" | "expense" | "transfer"
  category: string
  description: string
  date: string
  merchant?: string
  tags?: string[]
}

export interface Budget {
  id: string
  category: string
  amount: number
  spent: number
  period: "weekly" | "monthly" | "yearly"
  startDate: string
  endDate: string
}

export interface Goal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  targetDate: string
  category: string
  description?: string
}

export interface Investment {
  id: string
  symbol: string
  name: string
  shares: number
  currentPrice: number
  totalValue: number
  gainLoss: number
  gainLossPercentage: number
}

export interface FinanceContextType {
  accounts: Account[]
  transactions: Transaction[]
  budgets: Budget[]
  goals: Goal[]
  investments: Investment[]
  addTransaction: (transaction: Omit<Transaction, "id">) => void
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void
  deleteTransaction: (id: string) => void
  addBudget: (budget: Omit<Budget, "id">) => void
  updateBudget: (id: string, budget: Partial<Budget>) => void
  deleteBudget: (id: string) => void
  addGoal: (goal: Omit<Goal, "id">) => void
  updateGoal: (id: string, goal: Partial<Goal>) => void
  deleteGoal: (id: string) => void
}