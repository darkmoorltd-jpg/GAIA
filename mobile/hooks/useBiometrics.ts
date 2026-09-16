import { useState, useEffect, useCallback } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { supabase } from '../lib/supabase';
import { useUserStore } from '../store/userStore';

const BIOMETRIC_KEY = 'gaia_biometric_enabled';
const SESSION_EMAIL_KEY = 'gaia_last_email';

export const useBiometrics = () => {
  const [available, setAvailable] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [type, setType] = useState<string>('Biometrics');
  const [checking, setChecking] = useState(true);
  const setUser = useUserStore((s) => s.setUser);
  const loadScans = useUserStore((s) => s.loadScans);

  useEffect(() => {
    (async () => {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const supported = await LocalAuthentication.supportedAuthenticationTypesAsync();
      const stored = await SecureStore.getItemAsync(BIOMETRIC_KEY);

      if (supported.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        setType('Face ID');
      } else if (supported.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        setType('Fingerprint');
      } else {
        setType('Biometrics');
      }

      setAvailable(hasHardware && enrolled);
      setEnabled(stored === 'true');
      setChecking(false);
    })();
  }, []);

  const enable = useCallback(async () => {
    if (!available) return false;
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Enable biometric login for GAIA',
      cancelLabel: 'Cancel',
      disableDeviceFallback: false,
    });
    if (result.success) {
      await SecureStore.setItemAsync(BIOMETRIC_KEY, 'true');
      setEnabled(true);
      return true;
    }
    return false;
  }, [available]);

  const disable = useCallback(async () => {
    await SecureStore.deleteItemAsync(BIOMETRIC_KEY);
    setEnabled(false);
  }, []);

  const authenticate = useCallback(async (): Promise<boolean> => {
    if (!available) return false;
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Sign in to GAIA',
      cancelLabel: 'Use password',
      disableDeviceFallback: false,
    });
    return result.success;
  }, [available]);

  const signInWithBiometrics = useCallback(async (): Promise<boolean> => {
    if (!enabled || !available) return false;
    const ok = await authenticate();
    if (!ok) return false;

    // Refresh Supabase session — SecureStore holds it
    const { data, error } = await supabase.auth.refreshSession();
    if (error || !data.session) return false;

    setUser(data.session.user);
    await loadScans();
    return true;
  }, [enabled, available, authenticate]);

  const storeEmail = useCallback(async (email: string) => {
    await SecureStore.setItemAsync(SESSION_EMAIL_KEY, email);
  }, []);

  const getStoredEmail = useCallback(async () => {
    return await SecureStore.getItemAsync(SESSION_EMAIL_KEY);
  }, []);

  return {
    available,
    enabled,
    type,
    checking,
    enable,
    disable,
    authenticate,
    signInWithBiometrics,
    storeEmail,
    getStoredEmail,
  };
};
