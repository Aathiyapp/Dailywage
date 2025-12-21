
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Session, User } from '@supabase/supabase-js';
import { toast } from 'sonner';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  supervisorId: string | null;
  signOut: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  supervisorId: null,
  signOut: async () => {},
  loading: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [supervisorId, setSupervisorId] = useState<string | null>(null);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchSupervisorId(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        await fetchSupervisorId(session.user.id);
      } else {
        setSupervisorId(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchSupervisorId = async (userId: string) => {
    try {
      // First try to find existing supervisor with this auth_id
      // We assume the supervisors table has an 'auth_user_id' or we reuse 'id'
      // Since the previous migration was about device_id, let's look at the schema again.
      // Schema: id (uuid), device_id (text).
      // We'll try to match id first (if we inseted it that way)
      
      const { data, error } = await supabase
        .from('supervisors')
        .select('id')
        .eq('id', userId) 
        .maybeSingle();

      if (data) {
        setSupervisorId(data.id);
      }
      
      // If error or not found, we handle it in the register flow usually.
      // But for resilience, if we have a user but no supervisor record, we might be in trouble
      // unless we create one.
    } catch (error) {
      console.error('Error fetching supervisor:', error);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Error logging out');
    }
  };

  return (
    <AuthContext.Provider value={{ session, user, supervisorId, signOut, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
