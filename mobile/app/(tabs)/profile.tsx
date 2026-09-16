import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '../../components/ui/GlassCard';
import { useUserStore } from '../../store/userStore';
import { useBiometrics } from '../../hooks/useBiometrics';
import { COLORS, GRADIENTS, SPACING, RADIUS } from '../../lib/theme';

export default function ProfileScreen() {
  const user = useUserStore((s) => s.user);
  const scansRemaining = useUserStore((s) => s.scansRemaining);
  const plan = useUserStore((s) => s.plan);
  const logout = useUserStore((s) => s.logout);
  const bio = useBiometrics();

  const handleBiometricToggle = async (value: boolean) => {
    if (value) {
      const ok = await bio.enable();
      if (!ok) Alert.alert('Biometric not enabled', 'Try again or check device settings.');
    } else {
      await bio.disable();
    }
  };

  const handleLogout = async () => {
    Alert.alert('Sign out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)');
        },
      },
    ]);
  };

  const initials = user?.email?.charAt(0).toUpperCase() ?? 'G';

  return (
    <LinearGradient colors={GRADIENTS.dark} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Me</Text>

          {/* Avatar */}
          <GlassCard style={{ alignItems: 'center', paddingVertical: SPACING.xl, marginBottom: SPACING.lg }}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <Text style={styles.email}>{user?.email ?? 'guest@gaia'}</Text>
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={12} color={COLORS.green} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          </GlassCard>

          {/* Scans */}
          <GlassCard style={{ marginBottom: SPACING.lg }}>
            <Text style={styles.muted}>🎫 Scans Remaining</Text>
            <Text style={styles.bigNum}>{scansRemaining}</Text>
            <Text style={styles.mutedSmall}>Plan: {plan}</Text>
            <TouchableOpacity
              onPress={() => router.push('/payments/buy-scans')}
              style={styles.buyBtn}
            >
              <Text style={styles.buyBtnText}>💳 Buy More Scans</Text>
            </TouchableOpacity>
          </GlassCard>

          {/* Security */}
          <Text style={styles.sectionLabel}>SECURITY</Text>
          <GlassCard style={{ padding: 0, marginBottom: SPACING.lg }}>
            {bio.available && (
              <View style={styles.row}>
                <View style={styles.rowLeft}>
                  <Ionicons name="finger-print" size={20} color={COLORS.green} />
                  <View>
                    <Text style={styles.rowTitle}>{bio.type} Login</Text>
                    <Text style={styles.rowSub}>Sign in without typing</Text>
                  </View>
                </View>
                <Switch
                  value={bio.enabled}
                  onValueChange={handleBiometricToggle}
                  trackColor={{ false: COLORS.glass, true: 'rgba(0,230,118,0.4)' }}
                  thumbColor={bio.enabled ? COLORS.green : '#546E7A'}
                />
              </View>
            )}
            <TouchableOpacity style={styles.row}>
              <View style={styles.rowLeft}>
                <Ionicons name="keypad-outline" size={20} color={COLORS.textPrimary} />
                <Text style={styles.rowTitle}>Change PIN</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          </GlassCard>

          {/* Account */}
          <Text style={styles.sectionLabel}>ACCOUNT</Text>
          <GlassCard style={{ padding: 0, marginBottom: SPACING.lg }}>
            {[
              { icon: 'card-outline', label: 'Payment History' },
              { icon: 'shield-checkmark-outline', label: 'Verification' },
              { icon: 'globe-outline', label: 'Language', value: 'English' },
              { icon: 'moon-outline', label: 'Theme', value: 'Dark' },
              { icon: 'notifications-outline', label: 'Notifications' },
              { icon: 'help-circle-outline', label: 'Help & Support' },
            ].map((item, i) => (
              <TouchableOpacity key={item.label} style={styles.row}>
                <View style={styles.rowLeft}>
                  <Ionicons name={item.icon as any} size={20} color={COLORS.textPrimary} />
                  <Text style={styles.rowTitle}>{item.label}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {item.value && <Text style={styles.rowSub}>{item.value}</Text>}
                  <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
                </View>
              </TouchableOpacity>
            ))}
          </GlassCard>

          {/* Logout */}
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>

          <Text style={styles.version}>GAIA v1.0 · Darkmoor Ltd</Text>
          <View style={{ height: 60 }} />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.xl, paddingBottom: 100 },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.textPrimary, marginBottom: SPACING.lg },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: COLORS.green,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.green, shadowOpacity: 0.5, shadowRadius: 20, shadowOffset: { width: 0, height: 0 },
  },
  avatarText: { fontSize: 32, fontWeight: '800', color: '#fff' },
  email: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '700', marginTop: SPACING.md },
  verifiedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6,
  },
  verifiedText: { color: COLORS.green, fontSize: 11, fontWeight: '600' },
  muted: { color: COLORS.textSecondary, fontSize: 12 },
  mutedSmall: { color: COLORS.textMuted, fontSize: 11, marginTop: 4 },
  bigNum: { fontSize: 40, fontWeight: '800', color: COLORS.green, marginVertical: 6 },
  buyBtn: {
    backgroundColor: COLORS.green, borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md, alignItems: 'center', marginTop: SPACING.lg,
  },
  buyBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  sectionLabel: {
    fontSize: 10, color: COLORS.textMuted, letterSpacing: 1.5,
    fontWeight: '700', marginBottom: SPACING.sm, marginLeft: 4,
  },
  row: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingVertical: SPACING.lg, paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, flex: 1 },
  rowTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '500' },
  rowSub: { color: COLORS.textMuted, fontSize: 12 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: SPACING.sm, paddingVertical: SPACING.lg, marginTop: SPACING.md,
    borderWidth: 1, borderColor: 'rgba(255,59,48,0.3)',
    borderRadius: RADIUS.lg, backgroundColor: 'rgba(255,59,48,0.05)',
  },
  logoutText: { color: COLORS.danger, fontSize: 14, fontWeight: '700' },
  version: { color: COLORS.textMuted, fontSize: 10, textAlign: 'center', marginTop: SPACING.xl },
});
