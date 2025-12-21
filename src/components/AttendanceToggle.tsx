import { AttendanceStatus } from '@/hooks/useAttendance';
import { cn } from '@/lib/utils';

interface AttendanceToggleProps {
  status: AttendanceStatus;
  onChange: (status: AttendanceStatus) => void;
}

export function AttendanceToggle({ status, onChange }: AttendanceToggleProps) {
  const options: { value: AttendanceStatus; label: string }[] = [
    { value: 'present', label: 'P' },
    { value: 'half', label: '½' },
    { value: 'absent', label: 'A' },
  ];

  return (
    <div className="flex rounded-lg overflow-hidden border border-border">
      {options.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          className={cn(
            "flex-1 py-3 px-4 text-lg font-bold transition-colors touch-target",
            status === value && value === 'present' && "bg-present text-success-foreground",
            status === value && value === 'half' && "bg-half text-warning-foreground",
            status === value && value === 'absent' && "bg-absent text-destructive-foreground",
            status !== value && "bg-card text-muted-foreground active:bg-muted"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
