import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number;
  variant?: 'default' | 'success' | 'warning' | 'destructive';
  large?: boolean;
}

export function StatCard({ label, value, variant = 'default', large = false }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg p-4 text-center",
        variant === 'default' && "bg-card border border-border",
        variant === 'success' && "bg-success/10 border border-success/30",
        variant === 'warning' && "bg-warning/10 border border-warning/30",
        variant === 'destructive' && "bg-destructive/10 border border-destructive/30"
      )}
    >
      <div
        className={cn(
          "font-bold",
          large ? "text-3xl" : "text-2xl",
          variant === 'default' && "text-foreground",
          variant === 'success' && "text-success",
          variant === 'warning' && "text-warning",
          variant === 'destructive' && "text-destructive"
        )}
      >
        {value}
      </div>
      <div className="text-sm text-muted-foreground mt-1">{label}</div>
    </div>
  );
}
