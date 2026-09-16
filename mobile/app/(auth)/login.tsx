import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../../hooks/useAuth';
import { useBiometrics } from '../../hooks/useBiometrics';
import { GlowButton } from '../../components/ui/GlowButton';
import { COLORS, GRADIENTS, SPACING, RADIUS } from '../../lib/theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { signIn, loading } = useAuth();
  const bio = useBiometrics();

  useEffect(() => {
    (async () => {
      const storedEmail = await bio.getStoredEmail();
      if (storedEmail) setEmail(storedEmail);
    })();
  }, []);

  const handleLogin = async () => {
    setError(null);
    if (!email || !password) {
      setError('Enter your email and password');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    const res = await signIn(email.trim().toLowerCase(), password);
    if (res.success) {
      await bio.storeEmail(email.trim().toLowerCase());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/(tabs)');
    } else {
      setError(res.error ?? 'Sign in failed');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleBiometricLogin = async () => {
    const ok = await bio.signInWithBiometrics();
    if (ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/(tabs)');
    } else {
      Alert.alert('Biometric login failed', 'Please sign in with your password.');
    }
  };

  return (
    <LinearGradient colors={GRADIENTS.dark} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Logo */}
            <Text style={styles.logo}>GAIA</Text>
            <Text style={styles.tagline}>Global Agricultural Intelligence</Text>

            {/* Heading */}
            <Text style={styles.heading}>Welcome back</Text>
            <Text style={styles.subheading}>Sign in to continue</Text>

            {/* Email */}
            <View style={styles.field}>
              <Ionicons name="mail-outline" size={18} color={COLORS.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor={COLORS.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Password */}
            <View style={styles.field}>
              <Ionicons name="lock-closed-outline" size={18} color={COLORS.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={COLORS.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                <Ionicons
                  name={showPass ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>

            {/* Error */}
            {error && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={16} color={COLORS.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Forgot */}
            <TouchableOpacity
              onPress={() => router.push('/(auth)/forgot')}
              style={{ alignSelf: 'flex-end', marginBottom: SPACING.lg }}
            >
              <Text style={styles.forgot}>Forgot password?</Text>
            </TouchableOpacity>

            {/* Sign In */}
            <GlowButton
              label="Sign In"
              onPress={handleLogin}
              loading={loading}
            />

            {/* Biometric */}
            {bio.available && bio.enabled && !bio.checking && (
              <TouchableOpacity
                style={styles.bioBtn}
                onPress={handleBiometricLogin}
                activeOpacity={0.7}
              >
                <Ionicons name="finger-print" size={26} color={COLORS.green} />
                <Text style={styles.bioText}>Sign in with {bio.type}</Text>
              </TouchableOpacity>
            )}

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Sign Up link */}
            <TouchableOpacity
              onPress={() => router.push('/(auth)/signup')}
              style={styles.signupLink}
            >
              <Text style={styles.signupText}>
                Don't have an account?{' '}
                <Text style={{ color: COLORS.green, fontWeight: '700' }}>
                  Sign Up →
                </Text>
              </Text>
            </TouchableOpacity>

            <View style={{ height: 40 }} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.xl, paddingTop: SPACING.xxl },
  logo: {
    fontSize: 56, fontWeight: '900', color: COLORS.green, textAlign: 'center',
    letterSpacing: 4,
    textShadowColor: 'rgba(0,230,118,0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 24,
  },
  tagline: {
    textAlign: 'center', fontSize: 11, color: COLORS.textSecondary,
    letterSpacing: 2, textTransform: 'uppercase', marginTop: 8, marginBottom: 40,
  },
  heading: { fontSize: 26, fontWeight: '800', color: COLORS.textPrimary },
  subheading: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.xl },
  field: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.glass, borderColor: COLORS.border,
    borderWidth: 1, borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg, height: 56, marginBottom: SPACING.md,
  },
  input: { flex: 1, color: COLORS.textPrimary, fontSize: 15 },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,59,48,0.1)',
    borderColor: 'rgba(255,59,48,0.3)',
    borderWidth: 1, borderRadius: RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.md,
  },
  errorText: { color: COLORS.danger, fontSize: 12, flex: 1 },
  forgot: { color: COLORS.green, fontSize: 13, fontWeight: '600' },
  bioBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: SPACING.md, marginTop: SPACING.lg, paddingVertical: SPACING.lg,
    backgroundColor: COLORS.glass, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border,
  },
  bioText: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '600' },
  divider: {
    flexDirection: 'row', alignItems: 'center',
    gap: SPACING.md, marginTop: SPACING.xl,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { color: COLORS.textMuted, fontSize: 12 },
  signupLink: { marginTop: SPACING.xl, alignItems: 'center' },
  signupText: { color: COLORS.textSecondary, fontSize: 14 },
});
