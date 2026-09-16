import { create } from 'zustand';
import { supabase } from '../lib/supabase';

interface UserState {
  user: any | null;
  session: any | null;
  loading: boolean;
  scansRemaining: number;
  plan: string;
  isVerified: boolean;
  setUser: (user: any) => void;
  setSession: (session: any) => void;
  setScans: (scans: number, plan: string) => void;
  setVerified: (v: boolean) => void;
  loadScans: () => Promise<void>;
  decrementScan: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  session: null,
  loading: true,
  scansRemaining: 30,
  plan: 'free',
  isVerified: false,

  setUser: (user) => set({ user, loading: false }),
  setSession: (session) => set({ session }),
  setScans: (scans, plan) => set({ scansRemaining: scans, plan }),
  setVerified: (v) => set({ isVerified: v }),

  loadScans: async () => {
    const user = get().user;
    if (!user) return;
    try {
      const { data } = await supabase
        .from('user_scans')
        .select('*')
        .eq('user_id', user.id)
        .single();
      if (data) {
        set({ scansRemaining: data.scans_remaining ?? 30, plan: data.plan ?? 'free' });
      }
    } catch (e) {
      // Table may not exist for new users
    }
  },

  decrementScan: async () => {
    const user = get().user;
    if (!user) return;
    const current = get().scansRemaining;
    if (current <= 0) return;
    set({ scansRemaining: current - 1 });
    try {
      await supabase
        .from('user_scans')
        .update({ scans_remaining: current - 1 })
        .eq('user_id', user.id);
    } catch (e) {
      // Silent fail — rollback on next load
      set({ scansRemaining: current });
    }
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null, session: null, scansRemaining: 0, isVerified: false });
  },
}));
