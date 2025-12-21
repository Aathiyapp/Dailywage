import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { WorkerCard } from '@/components/WorkerCard';
import { WorkerFormDialog } from '@/components/WorkerFormDialog';
import { Button } from '@/components/ui/button';
import { useWorkers, Worker } from '@/hooks/useWorkers';
import { Skeleton } from '@/components/ui/skeleton';

export default function Workers() {
  const { workers, isLoading, addWorker, updateWorker, toggleWorkerActive } = useWorkers();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null);

  const activeWorkers = workers.filter(w => w.active);
  const inactiveWorkers = workers.filter(w => !w.active);

  const handleEdit = (worker: Worker) => {
    setEditingWorker(worker);
    setDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingWorker(null);
    setDialogOpen(true);
  };

  const handleSubmit = (data: { name: string; daily_wage: number }) => {
    if (editingWorker) {
      updateWorker.mutate({ id: editingWorker.id, ...data }, {
        onSuccess: () => setDialogOpen(false),
      });
    } else {
      addWorker.mutate(data, {
        onSuccess: () => setDialogOpen(false),
      });
    }
  };

  const handleToggleActive = (worker: Worker) => {
    toggleWorkerActive.mutate({ id: worker.id, active: !worker.active });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <PageHeader title="Workers" />
        <div className="p-4 space-y-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <PageHeader
        title="Workers"
        subtitle={`${activeWorkers.length} active`}
        action={
          <Button onClick={handleAdd} size="lg" className="touch-target">
            <Plus className="h-5 w-5 mr-1" />
            Add
          </Button>
        }
      />

      <div className="p-4 space-y-6 safe-bottom">
        {/* Active Workers */}
        {activeWorkers.length > 0 && (
          <div className="space-y-3">
            {activeWorkers.map(worker => (
              <WorkerCard
                key={worker.id}
                worker={worker}
                onEdit={handleEdit}
                onToggleActive={handleToggleActive}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {activeWorkers.length === 0 && (
          <div className="bg-muted rounded-lg p-8 text-center">
            <p className="text-muted-foreground mb-4">
              No workers yet. Add your first worker to get started.
            </p>
            <Button onClick={handleAdd} size="lg">
              <Plus className="h-5 w-5 mr-2" />
              Add Worker
            </Button>
          </div>
        )}

        {/* Inactive Workers */}
        {inactiveWorkers.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Inactive ({inactiveWorkers.length})
            </h2>
            {inactiveWorkers.map(worker => (
              <WorkerCard
                key={worker.id}
                worker={worker}
                onEdit={handleEdit}
                onToggleActive={handleToggleActive}
              />
            ))}
          </div>
        )}
      </div>

      <WorkerFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        worker={editingWorker}
        onSubmit={handleSubmit}
        isLoading={addWorker.isPending || updateWorker.isPending}
      />
    </div>
  );
}
