import { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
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

export default function SignUpScreen() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { signUp, loading } = useAuth();
  const bio = useBiometrics();

  const handleSignUp = async () => {
    setError(null);
    if (!firstName.trim() || !lastName.trim()) {
      setError('Enter your first and last name'); return;
    }
    if (!email.trim()) { setError('Enter your email'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (password !== confirm) { setError('Passwords do not match'); return; }

    const res = await signUp(
      email.trim().toLowerCase(),
      password,
      firstName.trim(),
      lastName.trim()
    );
    if (res.success) {
      await bio.storeEmail(email.trim().toLowerCase());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/(tabs)');
    } else {
      setError(res.error ?? 'Sign up failed');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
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
            <TouchableOpacity
              onPress={() => router.back()}
              style={{ marginBottom: SPACING.lg }}
            >
              <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>

            <Text style={styles.heading}>Create account</Text>
            <Text style={styles.subheading}>Get 30 free scans · No card needed</Text>

            {/* First name */}
            <View style={styles.field}>
              <Ionicons name="person-outline" size={18} color={COLORS.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="First name"
                placeholderTextColor={COLORS.textMuted}
                value={firstName}
                onChangeText={setFirstName}
                autoCapitalize="words"
              />
            </View>

            {/* Last name */}
            <View style={styles.field}>
              <Ionicons name="person-outline" size={18} color={COLORS.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="Last name"
                placeholderTextColor={COLORS.textMuted}
                value={lastName}
                onChangeText={setLastName}
                autoCapitalize="words"
              />
            </View>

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
                placeholder="Password (min 6 chars)"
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

            {/* Confirm */}
            <View style={styles.field}>
              <Ionicons name="lock-closed-outline" size={18} color={COLORS.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="Confirm password"
                placeholderTextColor={COLORS.textMuted}
                value={confirm}
                onChangeText={setConfirm}
                secureTextEntry={!showPass}
                autoCapitalize="none"
              />
            </View>

            {error && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={16} color={COLORS.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <GlowButton
              label="Create Account"
              sublabel="Free forever · 30 scans included"
              onPress={handleSignUp}
              loading={loading}
              style={{ marginTop: SPACING.lg }}
            />

            <TouchableOpacity
              onPress={() => router.back()}
              style={{ marginTop: SPACING.xl, alignItems: 'center' }}
            >
              <Text style={styles.bottomText}>
                Already have an account?{' '}
                <Text style={{ color: COLORS.green, fontWeight: '700' }}>
                  Sign In →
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
  scroll: { padding: SPACING.xl, paddingTop: SPACING.lg },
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
  bottomText: { color: COLORS.textSecondary, fontSize: 14 },
});
