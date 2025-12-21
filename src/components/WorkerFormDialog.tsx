import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Worker } from '@/hooks/useWorkers';

interface WorkerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  worker?: Worker | null;
  onSubmit: (data: { name: string; daily_wage: number }) => void;
  isLoading?: boolean;
}

export function WorkerFormDialog({ 
  open, 
  onOpenChange, 
  worker, 
  onSubmit,
  isLoading 
}: WorkerFormDialogProps) {
  const [name, setName] = useState('');
  const [dailyWage, setDailyWage] = useState('');

  useEffect(() => {
    if (worker) {
      setName(worker.name);
      setDailyWage(worker.daily_wage.toString());
    } else {
      setName('');
      setDailyWage('');
    }
  }, [worker, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !dailyWage) return;
    onSubmit({ name: name.trim(), daily_wage: Number(dailyWage) });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[90vw] rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {worker ? 'Edit Worker' : 'Add Worker'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-base">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Worker name"
              className="h-14 text-lg"
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="wage" className="text-base">Daily Wage (₹)</Label>
            <Input
              id="wage"
              type="number"
              inputMode="numeric"
              value={dailyWage}
              onChange={(e) => setDailyWage(e.target.value)}
              placeholder="500"
              className="h-14 text-lg"
              min="0"
            />
          </div>
          <Button 
            type="submit" 
            className="w-full h-14 text-lg font-semibold"
            disabled={!name.trim() || !dailyWage || isLoading}
          >
            {isLoading ? 'Saving...' : 'Save'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
