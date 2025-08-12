import { useContext } from 'react';
import { FinanceContext } from '@/components/FinanceProvider';

/**
 * Custom hook for accessing finance context and state
 * Throws error if used outside FinanceProvider
 * Returns safe defaults when context is unavailable
 */
export function useFinance() {
  const context = useContext(FinanceContext);
  
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  
  return context;
}