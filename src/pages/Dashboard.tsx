import { format } from 'date-fns';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { useAuth } from '@/contexts/AuthContext';
import { useTodayStats } from '@/hooks/useAttendance';
import { useWorkers } from '@/hooks/useWorkers';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
  const { supervisorId, loading: authLoading } = useAuth();
  const { activeWorkers, isLoading: workersLoading } = useWorkers();
  const { data: stats, isLoading: statsLoading } = useTodayStats(supervisorId);

  const today = format(new Date(), 'EEEE, d MMM yyyy');
  const isLoading = authLoading || workersLoading || statsLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <PageHeader title="Dashboard" subtitle={today} />
        <div className="p-4 space-y-4">
          <Skeleton className="h-24 w-full rounded-lg" />
          <div className="grid grid-cols-3 gap-3">
            <Skeleton className="h-20 rounded-lg" />
            <Skeleton className="h-20 rounded-lg" />
            <Skeleton className="h-20 rounded-lg" />
          </div>
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <PageHeader title="Dashboard" subtitle={today} />

      <div className="p-4 space-y-4">
        {/* Total Active Workers */}
        <div className="bg-primary text-primary-foreground rounded-lg p-6 text-center">
          <div className="text-5xl font-bold">{activeWorkers.length}</div>
          <div className="text-primary-foreground/80 mt-1">Active Workers</div>
        </div>

        {/* Attendance Stats */}
        <div className="grid grid-cols-3 gap-3">
          <StatCard
            label="Present"
            value={stats?.present ?? 0}
            variant="success"
          />
          <StatCard
            label="Half"
            value={stats?.half ?? 0}
            variant="warning"
          />
          <StatCard
            label="Absent"
            value={stats?.absent ?? 0}
            variant="destructive"
          />
        </div>

        {/* Today's Wage */}
        <div className="bg-card border border-border rounded-lg p-6 text-center">
          <div className="text-3xl font-bold text-foreground">
            ₹{(stats?.totalWage ?? 0).toLocaleString('en-IN')}
          </div>
          <div className="text-muted-foreground mt-1">Today's Total Wage</div>
        </div>

        {/* Quick Info */}
        {activeWorkers.length === 0 && (
          <div className="bg-muted rounded-lg p-6 text-center">
            <p className="text-muted-foreground">
              No workers added yet. Go to Workers tab to add your first worker.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
