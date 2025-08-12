import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, parseISO, isValid } from "date-fns"
import { Transaction, Account, Budget } from "@/types/finance"

/**
 * Combines class names using clsx and tailwind-merge
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Safely converts a value to a number, returning 0 for invalid values
 */
export function safeNumber(value: unknown): number {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

/**
 * Formats a currency amount with proper locale formatting
 * @param amount - The amount to format
 * @param currency - ISO 4217 currency code (defaults to USD)
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number, currency: string = "USD"): string {
  const safeAmount = safeNumber(amount)
  
  // Validate ISO 4217 currency code
  const validCurrency = /^[A-Z]{3}$/.test(currency) ? currency : "USD"
  
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: validCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount)
  } catch (error) {
    // Fallback if currency is not supported
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount)
  }
}

/**
 * Formats a percentage with proper rounding and bounds checking
 * @param value - The percentage value (0-100)
 * @param decimals - Number of decimal places (default: 1)
 * @returns Formatted percentage string
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  const safeValue = safeNumber(value)
  const clampedValue = Math.max(0, Math.min(100, safeValue))
  return `${clampedValue.toFixed(decimals)}%`
}

/**
 * Formats a date string or Date object
 * @param date - Date to format (string, Date, or null/undefined)
 * @param formatString - Format pattern (default: "MMM dd, yyyy")
 * @returns Formatted date string or fallback
 */
export function formatDate(date: string | Date | null | undefined, formatString: string = "MMM dd, yyyy"): string {
  if (!date) return "N/A"
  
  try {
    let dateObj: Date
    
    if (typeof date === "string") {
      dateObj = parseISO(date)
    } else {
      dateObj = date
    }
    
    if (!isValid(dateObj)) {
      return "Invalid Date"
    }
    
    return format(dateObj, formatString)
  } catch (error) {
    return "Invalid Date"
  }
}

/**
 * Calculates net worth from accounts
 * @param accounts - Array of accounts
 * @returns Total net worth
 */
export function calculateNetWorth(accounts: Account[] | null | undefined): number {
  if (!accounts || !Array.isArray(accounts)) return 0
  
  return accounts.reduce((total, account) => {
    if (!account) return total
    const balance = safeNumber(account.balance)
    return total + balance
  }, 0)
}

/**
 * Calculates total spending for a specific category
 * @param transactions - Array of transactions
 * @param category - Category to filter by
 * @param startDate - Optional start date filter
 * @param endDate - Optional end date filter
 * @returns Total spending amount
 */
export function calculateCategorySpending(
  transactions: Transaction[] | null | undefined,
  category: string,
  startDate?: string | Date,
  endDate?: string | Date
): number {
  if (!transactions || !Array.isArray(transactions) || !category) return 0
  
  return transactions
    .filter((transaction) => {
      if (!transaction) return false
      
      // Filter by category
      if (transaction.category !== category) return false
      
      // Filter by type (only expenses)
      if (transaction.type !== "expense") return false
      
      // Filter by date range if provided
      if (startDate || endDate) {
        const transactionDate = new Date(transaction.date)
        if (!isValid(transactionDate)) return false
        
        if (startDate) {
          const start = new Date(startDate)
          if (isValid(start) && transactionDate < start) return false
        }
        
        if (endDate) {
          const end = new Date(endDate)
          if (isValid(end) && transactionDate > end) return false
        }
      }
      
      return true
    })
    .reduce((total, transaction) => {
      const amount = safeNumber(transaction.amount)
      return total + Math.abs(amount) // Use absolute value for expenses
    }, 0)
}

/**
 * Calculates budget progress percentage
 * @param spent - Amount spent
 * @param budgetAmount - Budget limit
 * @returns Progress percentage (0-100+)
 */
export function calculateBudgetProgress(spent: number, budgetAmount: number): number {
  const safeSpent = safeNumber(spent)
  const safeBudget = safeNumber(budgetAmount)
  
  if (safeBudget <= 0) return 0
  
  const progress = (safeSpent / safeBudget) * 100
  return Math.max(0, progress) // Allow over 100% for overspending
}

/**
 * Calculates budget status based on spending
 * @param spent - Amount spent
 * @param budgetAmount - Budget limit
 * @returns Status string
 */
export function getBudgetStatus(spent: number, budgetAmount: number): "under" | "near" | "over" {
  const progress = calculateBudgetProgress(spent, budgetAmount)
  
  if (progress >= 100) return "over"
  if (progress >= 80) return "near"
  return "under"
}

/**
 * Groups transactions by category
 * @param transactions - Array of transactions
 * @returns Object with categories as keys and transaction arrays as values
 */
export function groupTransactionsByCategory(
  transactions: Transaction[] | null | undefined
): Record<string, Transaction[]> {
  if (!transactions || !Array.isArray(transactions)) return {}
  
  return transactions.reduce((groups, transaction) => {
    if (!transaction || !transaction.category) return groups
    
    const category = transaction.category
    if (!groups[category]) {
      groups[category] = []
    }
    groups[category].push(transaction)
    
    return groups
  }, {} as Record<string, Transaction[]>)
}

/**
 * Calculates monthly spending trend
 * @param transactions - Array of transactions
 * @param months - Number of months to analyze (default: 6)
 * @returns Array of monthly spending data
 */
export function calculateMonthlySpending(
  transactions: Transaction[] | null | undefined,
  months: number = 6
): Array<{ month: string; amount: number }> {
  if (!transactions || !Array.isArray(transactions)) return []
  
  const now = new Date()
  const monthlyData: Array<{ month: string; amount: number }> = []
  
  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const monthKey = format(date, "MMM yyyy")
    
    const monthSpending = transactions
      .filter((transaction) => {
        if (!transaction || transaction.type !== "expense") return false
        
        const transactionDate = new Date(transaction.date)
        if (!isValid(transactionDate)) return false
        
        return (
          transactionDate.getFullYear() === date.getFullYear() &&
          transactionDate.getMonth() === date.getMonth()
        )
      })
      .reduce((total, transaction) => {
        const amount = safeNumber(transaction.amount)
        return total + Math.abs(amount)
      }, 0)
    
    monthlyData.push({
      month: monthKey,
      amount: monthSpending,
    })
  }
  
  return monthlyData
}

/**
 * Validates and sanitizes financial data input
 * @param value - Input value to validate
 * @returns Sanitized number or null if invalid
 */
export function validateFinancialInput(value: string | number): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null
  }
  
  if (typeof value === "string") {
    // Remove currency symbols and whitespace
    const cleaned = value.replace(/[$,\s]/g, "")
    const num = parseFloat(cleaned)
    return Number.isFinite(num) ? num : null
  }
  
  return null
}

/**
 * Generates a unique ID for new records
 * @returns Unique string ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}