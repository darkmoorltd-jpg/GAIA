import { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { GlowButton } from '../../components/ui/GlowButton';
import { COLORS, GRADIENTS, SPACING, RADIUS } from '../../lib/theme';

export default function ForgotScreen() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { resetPassword, loading } = useAuth();

  const handleReset = async () => {
    setError(null);
    if (!email.trim()) { setError('Enter your email'); return; }
    const res = await resetPassword(email.trim().toLowerCase());
    if (res.success) setSent(true);
    else setError(res.error ?? 'Reset failed');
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
          >
            <TouchableOpacity
              onPress={() => router.back()}
              style={{ marginBottom: SPACING.xl }}
            >
              <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>

            {!sent ? (
              <>
                <Text style={styles.heading}>Reset password</Text>
                <Text style={styles.subheading}>
                  We'll send a reset link to your email.
                </Text>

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
                  />
                </View>

                {error && (
                  <View style={styles.errorBox}>
                    <Ionicons name="alert-circle-outline" size={16} color={COLORS.danger} />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}

                <GlowButton
                  label="Send reset link"
                  onPress={handleReset}
                  loading={loading}
                  style={{ marginTop: SPACING.lg }}
                />
              </>
            ) : (
              <View style={{ alignItems: 'center', paddingTop: 60 }}>
                <View style={styles.successCircle}>
                  <Ionicons name="checkmark" size={48} color={COLORS.green} />
                </View>
                <Text style={styles.heading}>Check your inbox</Text>
                <Text style={[styles.subheading, { textAlign: 'center', marginTop: 8 }]}>
                  If an account exists for {email}, you'll receive a reset link shortly.
                </Text>
                <TouchableOpacity
                  onPress={() => router.replace('/(auth)/login')}
                  style={{ marginTop: SPACING.xl }}
                >
                  <Text style={{ color: COLORS.green, fontWeight: '700', fontSize: 15 }}>
                    Back to Sign In
                  </Text>
                </TouchableOpacity>
              </View>
            )}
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
  successCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(0,230,118,0.15)',
    borderWidth: 2, borderColor: COLORS.green,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
});
