import { useEffect, useMemo, useRef, useState } from 'react';
import { format, addDays, subDays } from 'date-fns';
import { ChevronLeft, ChevronRight, Save } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { AttendanceToggle } from '@/components/AttendanceToggle';
import { Button } from '@/components/ui/button';
import { useWorkers } from '@/hooks/useWorkers';
import { useAttendance, AttendanceStatus } from '@/hooks/useAttendance';
import { Skeleton } from '@/components/ui/skeleton';

interface AttendanceEntry {
  worker_id: string;
  status: AttendanceStatus;
  wage_paid: number;
}

export default function Attendance() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const dateStr = useMemo(() => format(selectedDate, 'yyyy-MM-dd'), [selectedDate]);

  const { activeWorkers, isLoading: workersLoading } = useWorkers();
  const { attendance, isLoading: attendanceLoading, saveAttendance } = useAttendance(selectedDate);

  const [entries, setEntries] = useState<Record<string, AttendanceStatus>>({});
  const hasInitializedForDate = useRef<string | null>(null);

  // Reset local entries when date changes
  useEffect(() => {
    hasInitializedForDate.current = null;
    setEntries({});
  }, [dateStr]);

  // Initialize entries ONCE per date from backend (do not overwrite user taps)
  useEffect(() => {
    if (activeWorkers.length === 0) return;
    if (hasInitializedForDate.current === dateStr) return;

    const initial: Record<string, AttendanceStatus> = {};
    activeWorkers.forEach((worker) => {
      const existing = attendance.find((a) => a.worker_id === worker.id);
      initial[worker.id] = existing?.status ?? 'absent';
    });

    setEntries(initial);
    hasInitializedForDate.current = dateStr;
  }, [attendance, activeWorkers, dateStr]);

  // If new workers appear after init, add defaults without resetting existing choices
  useEffect(() => {
    if (activeWorkers.length === 0) return;
    if (hasInitializedForDate.current !== dateStr) return;

    setEntries((prev) => {
      let changed = false;
      const next = { ...prev };

      activeWorkers.forEach((worker) => {
        if (next[worker.id] === undefined) {
          const existing = attendance.find((a) => a.worker_id === worker.id);
          next[worker.id] = existing?.status ?? 'absent';
          changed = true;
        }
      });

      return changed ? next : prev;
    });
  }, [activeWorkers, attendance, dateStr]);

  const handleStatusChange = (workerId: string, status: AttendanceStatus) => {
    setEntries((prev) => ({ ...prev, [workerId]: status }));
  };

  const calculateWage = (dailyWage: number, status: AttendanceStatus): number => {
    switch (status) {
      case 'present': return dailyWage;
      case 'half': return dailyWage / 2;
      case 'absent': return 0;
    }
  };

  const handleSave = () => {
    const attendanceEntries: AttendanceEntry[] = activeWorkers.map(worker => ({
      worker_id: worker.id,
      status: entries[worker.id] ?? 'absent',
      wage_paid: calculateWage(worker.daily_wage, entries[worker.id] ?? 'absent'),
    }));

    saveAttendance.mutate(attendanceEntries);
  };

  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
  const totalWage = activeWorkers.reduce((sum, worker) => {
    return sum + calculateWage(worker.daily_wage, entries[worker.id] ?? 'absent');
  }, 0);

  const isLoading = workersLoading || attendanceLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <PageHeader title="Attendance" />
        <div className="p-4 space-y-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <PageHeader title="Attendance" subtitle="Mark daily attendance" />

      {/* Date Selector */}
      <div className="sticky top-[60px] z-30 bg-background border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedDate(d => subDays(d, 1))}
            className="touch-target"
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <div className="text-center">
            <div className="font-semibold text-lg">
              {format(selectedDate, 'd MMM yyyy')}
            </div>
            {isToday && (
              <div className="text-xs text-primary font-medium">Today</div>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedDate(d => addDays(d, 1))}
            className="touch-target"
            disabled={isToday}
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-4 safe-bottom">
        {activeWorkers.length === 0 ? (
          <div className="bg-muted rounded-lg p-8 text-center">
            <p className="text-muted-foreground">
              No active workers. Add workers first.
            </p>
          </div>
        ) : (
          <>
            {/* Worker List with Toggles */}
            <div className="space-y-3">
              {activeWorkers.map(worker => {
                const status = entries[worker.id] ?? 'absent';
                const wage = calculateWage(worker.daily_wage, status);
                
                return (
                  <div
                    key={worker.id}
                    className="bg-card border border-border rounded-lg p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{worker.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          ₹{worker.daily_wage}/day
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg">
                          ₹{wage.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>
                    <AttendanceToggle
                      status={status}
                      onChange={(s) => handleStatusChange(worker.id, s)}
                    />
                  </div>
                );
              })}
            </div>

            {/* Summary & Save */}
            <div className="bg-primary text-primary-foreground rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-primary-foreground/80">Total Wage</span>
                <span className="text-2xl font-bold">
                  ₹{totalWage.toLocaleString('en-IN')}
                </span>
              </div>
              <Button
                onClick={handleSave}
                disabled={saveAttendance.isPending}
                className="w-full h-14 text-lg font-semibold bg-primary-foreground text-primary hover:bg-primary-foreground/90"
              >
                <Save className="h-5 w-5 mr-2" />
                {saveAttendance.isPending ? 'Saving...' : 'Save Attendance'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
