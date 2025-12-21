import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';

export type AttendanceStatus = 'present' | 'half' | 'absent';

export interface Attendance {
  id: string;
  worker_id: string;
  date: string;
  status: AttendanceStatus;
  wage_paid: number;
  created_at: string;
}

export function useAttendance(date: Date) {
  const queryClient = useQueryClient();
  const dateStr = format(date, 'yyyy-MM-dd');

  const attendanceQuery = useQuery({
    queryKey: ['attendance', dateStr],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('date', dateStr);
      
      if (error) throw error;
      return data as Attendance[];
    },
  });

  const saveAttendance = useMutation({
    mutationFn: async (entries: { worker_id: string; status: AttendanceStatus; wage_paid: number }[]) => {
      // Delete existing entries for this date
      const workerIds = entries.map(e => e.worker_id);
      await supabase
        .from('attendance')
        .delete()
        .eq('date', dateStr)
        .in('worker_id', workerIds);

      // Insert new entries (only non-absent or all if you want to track absent)
      const toInsert = entries.map(e => ({
        worker_id: e.worker_id,
        date: dateStr,
        status: e.status,
        wage_paid: e.wage_paid,
      }));

      const { error } = await supabase
        .from('attendance')
        .insert(toInsert);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      toast.success('Attendance saved');
    },
    onError: () => {
      toast.error('Failed to save attendance');
    },
  });

  return {
    attendance: attendanceQuery.data ?? [],
    isLoading: attendanceQuery.isLoading,
    saveAttendance,
  };
}

export function useWorkerAttendance(workerId: string) {
  return useQuery({
    queryKey: ['worker-attendance', workerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('worker_id', workerId)
        .order('date', { ascending: false });
      
      if (error) throw error;
      return data as Attendance[];
    },
    enabled: !!workerId,
  });
}

export function useTodayStats(supervisorId: string | null) {
  const today = format(new Date(), 'yyyy-MM-dd');

  return useQuery({
    queryKey: ['today-stats', supervisorId, today],
    queryFn: async () => {
      if (!supervisorId) return { present: 0, half: 0, absent: 0, totalWage: 0 };

      // Get active workers
      const { data: workers } = await supabase
        .from('workers')
        .select('id')
        .eq('supervisor_id', supervisorId)
        .eq('active', true);

      const workerIds = workers?.map(w => w.id) ?? [];
      if (workerIds.length === 0) {
        return { present: 0, half: 0, absent: 0, totalWage: 0, totalWorkers: 0 };
      }

      // Get today's attendance
      const { data: attendance } = await supabase
        .from('attendance')
        .select('*')
        .eq('date', today)
        .in('worker_id', workerIds);

      const present = attendance?.filter(a => a.status === 'present').length ?? 0;
      const half = attendance?.filter(a => a.status === 'half').length ?? 0;
      const absent = workerIds.length - present - half;
      const totalWage = attendance?.reduce((sum, a) => sum + Number(a.wage_paid), 0) ?? 0;

      return { present, half, absent, totalWage, totalWorkers: workerIds.length };
    },
    enabled: !!supervisorId,
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}
