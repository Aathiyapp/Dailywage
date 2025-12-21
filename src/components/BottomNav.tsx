import { Link, useLocation } from 'react-router-dom';
import { Home, Users, CalendarCheck, Wallet, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/workers', icon: Users, label: 'Workers' },
  { path: '/attendance', icon: CalendarCheck, label: 'Attend' },
  { path: '/advance', icon: Wallet, label: 'Advance' },
  { path: '/ledger', icon: FileText, label: 'Ledger' },
];

export function BottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border h-nav">
      <div className="flex items-stretch justify-around h-full max-w-lg mx-auto px-2">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={cn(
                "flex flex-col items-center justify-center flex-1 gap-0.5 touch-target",
                "transition-colors",
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground active:text-primary"
              )}
            >
              <Icon className="h-6 w-6" strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
