import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';

export interface Advance {
  id: string;
  worker_id: string;
  amount: number;
  date: string;
  remarks: string | null;
  created_at: string;
}

export function useAdvances() {
  const queryClient = useQueryClient();

  const addAdvance = useMutation({
    mutationFn: async ({ worker_id, amount, date, remarks }: { 
      worker_id: string; 
      amount: number; 
      date: Date;
      remarks?: string;
    }) => {
      const { error } = await supabase
        .from('advances')
        .insert({ 
          worker_id, 
          amount, 
          date: format(date, 'yyyy-MM-dd'),
          remarks: remarks || null 
        });
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['advances'] });
      queryClient.invalidateQueries({ queryKey: ['worker-advances'] });
      toast.success('Advance recorded');
    },
    onError: () => {
      toast.error('Failed to record advance');
    },
  });

  return { addAdvance };
}

export function useWorkerAdvances(workerId: string) {
  return useQuery({
    queryKey: ['worker-advances', workerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('advances')
        .select('*')
        .eq('worker_id', workerId)
        .order('date', { ascending: false });
      
      if (error) throw error;
      return data as Advance[];
    },
    enabled: !!workerId,
  });
}
