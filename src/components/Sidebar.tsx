"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  CreditCard,
  DollarSign,
  FileText,
  Home,
  PieChart,
  Settings,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const navigation = [
  {
    name: "Dashboard",
    href: "/",
    icon: Home,
    description: "Overview of your finances",
  },
  {
    name: "Transactions",
    href: "/transactions",
    icon: CreditCard,
    description: "View and manage transactions",
  },
  {
    name: "Budget",
    href: "/budget",
    icon: Target,
    description: "Set and track budgets",
  },
  {
    name: "Accounts",
    href: "/accounts",
    icon: Wallet,
    description: "Manage your accounts",
  },
  {
    name: "Reports",
    href: "/reports",
    icon: BarChart3,
    description: "Financial reports and analytics",
  },
  {
    name: "Investments",
    href: "/investments",
    icon: TrendingUp,
    description: "Track your investments",
  },
  {
    name: "Goals",
    href: "/goals",
    icon: PieChart,
    description: "Financial goals and savings",
  },
]

const bottomNavigation = [
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
    description: "App settings and preferences",
  },
  {
    name: "Help",
    href: "/help",
    icon: FileText,
    description: "Help and documentation",
  },
]

interface SidebarProps {
  className?: string
}

export default function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <div
      className={cn(
        "flex h-full flex-col border-r bg-background",
        isCollapsed ? "w-16" : "w-64",
        className
      )}
    >
      {/* Logo section */}
      <div className="flex h-16 items-center border-b px-4">
        <div className="flex items-center space-x-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <DollarSign className="h-5 w-5 text-primary-foreground" />
          </div>
          {!isCollapsed && (
            <div className="font-bold">FinanceTracker</div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-2">
        <div className="space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start",
                    isCollapsed ? "px-2" : "px-3",
                    isActive && "bg-secondary font-medium"
                  )}
                  title={isCollapsed ? item.description : undefined}
                >
                  <item.icon className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
                  {!isCollapsed && <span>{item.name}</span>}
                </Button>
              </Link>
            )
          })}
        </div>

        {/* Divider */}
        <div className="my-4 border-t" />

        {/* Bottom navigation */}
        <div className="space-y-1">
          {bottomNavigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start",
                    isCollapsed ? "px-2" : "px-3",
                    isActive && "bg-secondary font-medium"
                  )}
                  title={isCollapsed ? item.description : undefined}
                >
                  <item.icon className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
                  {!isCollapsed && <span>{item.name}</span>}
                </Button>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Collapse toggle - hidden on mobile */}
      <div className="hidden border-t p-2 md:block">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full"
        >
          {isCollapsed ? "→" : "←"}
          {!isCollapsed && <span className="ml-2">Collapse</span>}
        </Button>
      </div>
    </div>
  )
}