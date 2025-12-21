import { useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface Worker {
  id: string;
  supervisor_id: string;
  name: string;
  daily_wage: number;
  active: boolean;
  created_at: string;
}

export function useWorkers() {
  const { supervisorId } = useAuth();
  const queryClient = useQueryClient();

  const workersQuery = useQuery({
    queryKey: ['workers', supervisorId],
    queryFn: async () => {
      if (!supervisorId) return [];
      const { data, error } = await supabase
        .from('workers')
        .select('*')
        .eq('supervisor_id', supervisorId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Worker[];
    },
    enabled: !!supervisorId,
  });

  const activeWorkers = useMemo(
    () => (workersQuery.data?.filter((w) => w.active) ?? []),
    [workersQuery.data]
  );

  const addWorker = useMutation({
    mutationFn: async ({ name, daily_wage }: { name: string; daily_wage: number }) => {
      if (!supervisorId) throw new Error('No supervisor');
      const { data, error } = await supabase
        .from('workers')
        .insert({ supervisor_id: supervisorId, name, daily_wage })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workers'] });
      toast.success('Worker added');
    },
    onError: () => {
      toast.error('Failed to add worker');
    },
  });

  const updateWorker = useMutation({
    mutationFn: async ({ id, name, daily_wage }: { id: string; name: string; daily_wage: number }) => {
      const { error } = await supabase
        .from('workers')
        .update({ name, daily_wage })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workers'] });
      toast.success('Worker updated');
    },
    onError: () => {
      toast.error('Failed to update worker');
    },
  });

  const toggleWorkerActive = useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }) => {
      const { error } = await supabase
        .from('workers')
        .update({ active })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workers'] });
      toast.success('Worker status updated');
    },
    onError: () => {
      toast.error('Failed to update worker');
    },
  });

  return {
    workers: workersQuery.data ?? [],
    activeWorkers,
    isLoading: workersQuery.isLoading,
    addWorker,
    updateWorker,
    toggleWorkerActive,
  };
}
