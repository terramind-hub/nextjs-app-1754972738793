import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import FinanceProvider from '@/components/FinanceProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Personal Finance Manager',
  description: 'Manage your personal finances with ease. Track expenses, budgets, and savings goals.',
  keywords: ['finance', 'budget', 'expenses', 'savings', 'money management'],
  authors: [{ name: 'Terramind' }],
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <FinanceProvider>
          {children}
        </FinanceProvider>
      </body>
    </html>
  )
}