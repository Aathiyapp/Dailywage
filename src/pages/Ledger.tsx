import { useState } from 'react';
import { ChevronRight, Download, FileText } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { useWorkers, Worker } from '@/hooks/useWorkers';
import { Skeleton } from '@/components/ui/skeleton';
import { WorkerLedgerDetail } from '@/components/WorkerLedgerDetail';
import { cn } from '@/lib/utils';

export default function Ledger() {
  const { activeWorkers, workers, isLoading } = useWorkers();
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <PageHeader title="Worker Ledger" />
        <div className="p-4 space-y-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-16 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (selectedWorker) {
    return (
      <WorkerLedgerDetail 
        worker={selectedWorker} 
        onBack={() => setSelectedWorker(null)} 
      />
    );
  }

  return (
    <div className="min-h-screen">
      <PageHeader 
        title="Worker Ledger" 
        subtitle="View individual records" 
      />

      <div className="p-4 space-y-3 safe-bottom">
        {workers.length === 0 ? (
          <div className="bg-muted rounded-lg p-8 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">
              No workers yet. Add workers to see their ledger.
            </p>
          </div>
        ) : (
          <>
            {/* Active Workers */}
            {activeWorkers.length > 0 && (
              <div className="space-y-2">
                {activeWorkers.map(worker => (
                  <button
                    key={worker.id}
                    onClick={() => setSelectedWorker(worker)}
                    className="w-full flex items-center justify-between p-4 bg-card border border-border rounded-lg touch-target active:bg-muted transition-colors"
                  >
                    <div className="text-left">
                      <h3 className="font-semibold text-lg">{worker.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        ₹{worker.daily_wage}/day
                      </p>
                    </div>
                    <ChevronRight className="h-6 w-6 text-muted-foreground" />
                  </button>
                ))}
              </div>
            )}

            {/* Inactive Workers */}
            {workers.filter(w => !w.active).length > 0 && (
              <div className="space-y-2 pt-4">
                <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  Inactive Workers
                </h2>
                {workers.filter(w => !w.active).map(worker => (
                  <button
                    key={worker.id}
                    onClick={() => setSelectedWorker(worker)}
                    className="w-full flex items-center justify-between p-4 bg-muted/50 border border-muted rounded-lg touch-target active:bg-muted transition-colors"
                  >
                    <div className="text-left">
                      <h3 className="font-semibold text-lg text-muted-foreground">
                        {worker.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        ₹{worker.daily_wage}/day
                      </p>
                    </div>
                    <ChevronRight className="h-6 w-6 text-muted-foreground" />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
