import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useUserStore } from '../store/userStore';

interface AuthResult {
  error: string | null;
  success: boolean;
}

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const setUser = useUserStore((s) => s.setUser);
  const loadScans = useUserStore((s) => s.loadScans);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      setUser(data.user);
      await loadScans();
      return { error: null, success: true };
    } catch (e: any) {
      return { error: e.message ?? 'Sign in failed', success: false };
    } finally {
      setLoading(false);
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, firstName: string, lastName: string): Promise<AuthResult> => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      if (data.user) {
        // Create user_scans row
        try {
          await supabase.from('user_scans').insert({
            user_id: data.user.id,
            scans_remaining: 30,
            plan: 'free',
          });
        } catch (_) {}
        // Create profile row
        try {
          await supabase.from('user_profiles').insert({
            user_id: data.user.id,
            first_name: firstName,
            last_name: lastName,
            email,
          });
        } catch (_) {}
        setUser(data.user);
      }
      return { error: null, success: true };
    } catch (e: any) {
      return { error: e.message ?? 'Sign up failed', success: false };
    } finally {
      setLoading(false);
    }
  }, []);

  const resetPassword = useCallback(async (email: string): Promise<AuthResult> => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;
      return { error: null, success: true };
    } catch (e: any) {
      return { error: e.message ?? 'Reset failed', success: false };
    } finally {
      setLoading(false);
    }
  }, []);

  return { signIn, signUp, resetPassword, loading };
};
