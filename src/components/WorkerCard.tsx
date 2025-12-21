import { Worker } from '@/hooks/useWorkers';
import { Button } from '@/components/ui/button';
import { Edit2, UserX, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WorkerCardProps {
  worker: Worker;
  onEdit: (worker: Worker) => void;
  onToggleActive: (worker: Worker) => void;
}

export function WorkerCard({ worker, onEdit, onToggleActive }: WorkerCardProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between p-4 rounded-lg border",
        worker.active 
          ? "bg-card border-border" 
          : "bg-muted/50 border-muted"
      )}
    >
      <div className="flex-1 min-w-0">
        <h3 className={cn(
          "font-semibold text-lg truncate",
          !worker.active && "text-muted-foreground"
        )}>
          {worker.name}
        </h3>
        <p className="text-muted-foreground">
          ₹{worker.daily_wage.toLocaleString('en-IN')}/day
        </p>
      </div>
      <div className="flex items-center gap-2 ml-2">
        <Button
          variant="outline"
          size="icon"
          onClick={() => onEdit(worker)}
          className="touch-target"
        >
          <Edit2 className="h-5 w-5" />
        </Button>
        <Button
          variant={worker.active ? "outline" : "default"}
          size="icon"
          onClick={() => onToggleActive(worker)}
          className="touch-target"
        >
          {worker.active ? (
            <UserX className="h-5 w-5" />
          ) : (
            <UserCheck className="h-5 w-5" />
          )}
        </Button>
      </div>
    </div>
  );
}
