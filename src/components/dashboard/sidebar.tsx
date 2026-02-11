'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  TrendingUp, 
  BarChart3, 
  Activity,
  Coins,
  ArrowUpDown,
  Settings
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Coins/Markets', href: '/coins', icon: Coins },
  { name: 'Trades', href: '/trades', icon: ArrowUpDown },
  { name: 'Market Cap', href: '/market-cap', icon: BarChart3 },
  { name: 'Fear & Greed', href: '/fear-greed', icon: TrendingUp },
  { name: 'Average RSI', href: '/average-rsi', icon: Activity },
  { name: 'Altseason', href: '/altseason', icon: TrendingUp },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 bg-card border-r border-border h-screen">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-foreground">Crypto Trading</h2>
        <p className="text-sm text-muted-foreground">Automated Platform</p>
      </div>
      
      <nav className="px-4 pb-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                  )}
                >
                  <item.icon className="mr-3 h-4 w-4" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}