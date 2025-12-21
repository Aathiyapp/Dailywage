import { ArrowLeft, Download } from 'lucide-react';
import { format } from 'date-fns';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { Button } from '@/components/ui/button';
import { Worker } from '@/hooks/useWorkers';
import { useWorkerAttendance } from '@/hooks/useAttendance';
import { useWorkerAdvances } from '@/hooks/useAdvances';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

interface WorkerLedgerDetailProps {
  worker: Worker;
  onBack: () => void;
}

export function WorkerLedgerDetail({ worker, onBack }: WorkerLedgerDetailProps) {
  const { data: attendance, isLoading: attendanceLoading } = useWorkerAttendance(worker.id);
  const { data: advances, isLoading: advancesLoading } = useWorkerAdvances(worker.id);

  const isLoading = attendanceLoading || advancesLoading;

  // Calculate stats
  const totalDaysWorked = attendance?.filter(a => a.status === 'present').length ?? 0;
  const halfDays = attendance?.filter(a => a.status === 'half').length ?? 0;
  const effectiveDays = totalDaysWorked + (halfDays * 0.5);
  const totalWagesEarned = attendance?.reduce((sum, a) => sum + Number(a.wage_paid), 0) ?? 0;
  const totalAdvances = advances?.reduce((sum, a) => sum + Number(a.amount), 0) ?? 0;
  const netPayable = totalWagesEarned - totalAdvances;

  const handleExportCSV = () => {
    if (!attendance || !advances) return;

    // Create CSV content
    const lines = [
      ['Worker Ledger Report'],
      [`Name: ${worker.name}`],
      [`Daily Wage: ${worker.daily_wage}`],
      [`Generated: ${format(new Date(), 'yyyy-MM-dd HH:mm')}`],
      [],
      ['ATTENDANCE RECORDS'],
      ['Date', 'Status', 'Wage Paid'],
      ...attendance.map(a => [a.date, a.status, a.wage_paid.toString()]),
      [],
      ['ADVANCE RECORDS'],
      ['Date', 'Amount', 'Remarks'],
      ...advances.map(a => [a.date, a.amount.toString(), a.remarks || '']),
      [],
      ['SUMMARY'],
      ['Total Days Worked', totalDaysWorked.toString()],
      ['Half Days', halfDays.toString()],
      ['Total Wages Earned', totalWagesEarned.toString()],
      ['Total Advances', totalAdvances.toString()],
      ['Net Payable', netPayable.toString()],
    ];

    const csvContent = lines.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${worker.name.replace(/\s+/g, '_')}_ledger_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <PageHeader title={worker.name} />
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-20 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <PageHeader
        title={worker.name}
        subtitle={`₹${worker.daily_wage}/day`}
        action={
          <Button variant="ghost" size="icon" onClick={onBack} className="touch-target">
            <ArrowLeft className="h-6 w-6" />
          </Button>
        }
      />

      <div className="p-4 space-y-4 safe-bottom">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard 
            label="Days Worked" 
            value={effectiveDays} 
          />
          <StatCard 
            label="Wages Earned" 
            value={`₹${totalWagesEarned.toLocaleString('en-IN')}`} 
            variant="success"
          />
          <StatCard 
            label="Advances" 
            value={`₹${totalAdvances.toLocaleString('en-IN')}`} 
            variant="warning"
          />
          <StatCard 
            label="Net Payable" 
            value={`₹${netPayable.toLocaleString('en-IN')}`} 
            variant={netPayable >= 0 ? 'success' : 'destructive'}
          />
        </div>

        {/* Recent Attendance */}
        <div className="bg-card border border-border rounded-lg">
          <div className="p-4 border-b border-border">
            <h3 className="font-semibold">Recent Attendance</h3>
          </div>
          <div className="divide-y divide-border">
            {attendance && attendance.length > 0 ? (
              attendance.slice(0, 10).map(a => (
                <div key={a.id} className="flex items-center justify-between p-4">
                  <div>
                    <div className="font-medium">{format(new Date(a.date), 'd MMM yyyy')}</div>
                    <div className="text-sm text-muted-foreground capitalize">{a.status}</div>
                  </div>
                  <div className="font-semibold">₹{Number(a.wage_paid).toLocaleString('en-IN')}</div>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-muted-foreground">
                No attendance records
              </div>
            )}
          </div>
        </div>

        {/* Recent Advances */}
        <div className="bg-card border border-border rounded-lg">
          <div className="p-4 border-b border-border">
            <h3 className="font-semibold">Recent Advances</h3>
          </div>
          <div className="divide-y divide-border">
            {advances && advances.length > 0 ? (
              advances.slice(0, 10).map(a => (
                <div key={a.id} className="flex items-center justify-between p-4">
                  <div>
                    <div className="font-medium">{format(new Date(a.date), 'd MMM yyyy')}</div>
                    {a.remarks && (
                      <div className="text-sm text-muted-foreground">{a.remarks}</div>
                    )}
                  </div>
                  <div className="font-semibold text-warning">
                    -₹{Number(a.amount).toLocaleString('en-IN')}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-muted-foreground">
                No advance records
              </div>
            )}
          </div>
        </div>

        {/* Export Button */}
        <Button
          onClick={handleExportCSV}
          variant="outline"
          className="w-full h-14 text-lg"
          disabled={!attendance || !advances}
        >
          <Download className="h-5 w-5 mr-2" />
          Export CSV
        </Button>
      </div>
    </div>
  );
}
