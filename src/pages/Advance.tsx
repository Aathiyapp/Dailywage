import { useState } from 'react';
import { format } from 'date-fns';
import { ChevronDown, Save } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useWorkers } from '@/hooks/useWorkers';
import { useAdvances } from '@/hooks/useAdvances';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function Advance() {
  const { activeWorkers, isLoading } = useWorkers();
  const { addAdvance } = useAdvances();
  
  const [selectedWorker, setSelectedWorker] = useState<string>('');
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');

  const today = new Date();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWorker || !amount) return;

    addAdvance.mutate(
      {
        worker_id: selectedWorker,
        amount: Number(amount),
        date: today,
        remarks: remarks.trim() || undefined,
      },
      {
        onSuccess: () => {
          setSelectedWorker('');
          setAmount('');
          setRemarks('');
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <PageHeader title="Record Advance" />
        <div className="p-4 space-y-4">
          <Skeleton className="h-14 rounded-lg" />
          <Skeleton className="h-14 rounded-lg" />
          <Skeleton className="h-24 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <PageHeader 
        title="Record Advance" 
        subtitle={format(today, 'd MMM yyyy')} 
      />

      <form onSubmit={handleSubmit} className="p-4 space-y-6 safe-bottom">
        {activeWorkers.length === 0 ? (
          <div className="bg-muted rounded-lg p-8 text-center">
            <p className="text-muted-foreground">
              No active workers. Add workers first.
            </p>
          </div>
        ) : (
          <>
            {/* Worker Selection */}
            <div className="space-y-2">
              <Label className="text-base">Select Worker</Label>
              <Select value={selectedWorker} onValueChange={setSelectedWorker}>
                <SelectTrigger className="h-14 text-lg">
                  <SelectValue placeholder="Choose worker" />
                </SelectTrigger>
                <SelectContent>
                  {activeWorkers.map(worker => (
                    <SelectItem 
                      key={worker.id} 
                      value={worker.id}
                      className="py-3 text-base"
                    >
                      {worker.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label className="text-base">Amount (₹)</Label>
              <Input
                type="number"
                inputMode="numeric"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="h-14 text-lg"
                min="0"
              />
            </div>

            {/* Remarks (Optional) */}
            <div className="space-y-2">
              <Label className="text-base">
                Remarks <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g., Medical expense"
                className="text-base min-h-[80px]"
              />
            </div>

            {/* Submit */}
            <Button
              type="submit"
              disabled={!selectedWorker || !amount || addAdvance.isPending}
              className="w-full h-14 text-lg font-semibold"
            >
              <Save className="h-5 w-5 mr-2" />
              {addAdvance.isPending ? 'Saving...' : 'Record Advance'}
            </Button>
          </>
        )}
      </form>
    </div>
  );
}
