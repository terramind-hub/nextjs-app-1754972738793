'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  CreditCard, 
  Target, 
  BarChart3,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';

const navigationItems = [
  {
    href: '/',
    label: 'Dashboard',
    icon: Home
  },
  {
    href: '/transactions',
    label: 'Transactions',
    icon: CreditCard
  },
  {
    href: '/budgets',
    label: 'Budgets',
    icon: Target
  },
  {
    href: '/reports',
    label: 'Reports',
    icon: BarChart3
  }
];

export default function Navigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:flex w-60 min-h-screen bg-background border-r border-border flex-col p-4 shrink-0">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">FinanceApp</h1>
        </div>
        
        <div className="space-y-2 flex-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-3 h-12 text-left"
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Navigation */}
      <div className="md:hidden">
        {/* Mobile Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-background">
          <h1 className="text-xl font-bold text-foreground">FinanceApp</h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleMobileMenu}
            className="p-2"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </Button>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
            <div className="fixed inset-y-0 left-0 w-64 bg-background border-r border-border p-4">
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-xl font-bold text-foreground">FinanceApp</h1>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleMobileMenu}
                  className="p-2"
                >
                  <X className="h-6 w-6" />
                </Button>
              </div>
              
              <div className="space-y-2">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link key={item.href} href={item.href} onClick={toggleMobileMenu}>
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-3 h-12 text-left"
                      >
                        <Icon className="h-5 w-5" />
                        {item.label}
                      </Button>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation for Mobile (Alternative) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border p-2">
        <div className="flex justify-around">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex flex-col items-center gap-1 h-auto py-2 px-3"
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-xs">{item.label}</span>
                </Button>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}