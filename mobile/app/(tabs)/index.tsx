import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '../../components/ui/GlassCard';
import { GlowButton } from '../../components/ui/GlowButton';
import { StatCard } from '../../components/ui/StatCard';
import { useUserStore } from '../../store/userStore';
import { COLORS, GRADIENTS, SPACING, TYPOGRAPHY, RADIUS, SHADOWS } from '../../lib/theme';

const QUICK_ACTIONS = [
  { icon: 'leaf', label: 'Crops', route: '/scan/crops', color: COLORS.green },
  { icon: 'bug', label: 'Pests', route: '/scan/pests', color: COLORS.warning },
  { icon: 'earth', label: 'Soil', route: '/scan/soil', color: '#8D6E63' },
  { icon: 'paw', label: 'Livestock', route: '/scan/livestock', color: COLORS.purple },
  { icon: 'mic', label: 'Voice AI', route: '/voice', color: COLORS.info },
  { icon: 'planet', label: 'Satellite', route: '/satellite', color: '#26C6DA' },
];

export default function HomeScreen() {
  const scansRemaining = useUserStore((s) => s.scansRemaining);
  const user = useUserStore((s) => s.user);

  const firstName = user?.email?.split('@')[0] ?? 'farmer';
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <LinearGradient colors={GRADIENTS.dark} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>{greeting},</Text>
              <Text style={styles.name}>{firstName}.</Text>
            </View>
            <View style={styles.headerIcons}>
              <TouchableOpacity onPress={() => router.push('/notifications')}>
                <Ionicons name="notifications-outline" size={24} color={COLORS.textPrimary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => router.push('/(tabs)/profile')}>
                <Ionicons name="person-circle-outline" size={26} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Weather Card */}
          <GlassCard style={styles.weatherCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.weatherLine}>☀️  Abuja, FCT</Text>
              <Text style={styles.temp}>28°C</Text>
              <Text style={styles.weatherSub}>Partly cloudy · Rain in 2h</Text>
            </View>
            <View style={styles.weatherRight}>
              <Text style={styles.weatherLabel}>Humidity</Text>
              <Text style={styles.weatherValue}>62%</Text>
            </View>
          </GlassCard>

          {/* Primary CTA — Scan */}
          <GlowButton
            label="📷  Scan a leaf now"
            sublabel={`${scansRemaining} scans remaining`}
            onPress={() => router.push('/(tabs)/scan')}
            style={{ marginTop: SPACING.lg }}
          />

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <StatCard icon="🎫" label="Scans" value={scansRemaining} />
            <StatCard icon="🌾" label="Crops" value={12} accent={COLORS.green} />
            <StatCard icon="🐛" label="Pests" value={102} accent={COLORS.warning} />
          </View>

          {/* Quick Actions */}
          <Text style={styles.section}>Quick Actions</Text>
          <View style={styles.grid}>
            {QUICK_ACTIONS.map((a) => (
              <TouchableOpacity
                key={a.label}
                style={styles.tile}
                onPress={() => router.push(a.route as any)}
                activeOpacity={0.7}
              >
                <View style={[styles.tileIcon, { backgroundColor: `${a.color}22`, borderColor: `${a.color}66` }]}>
                  <Ionicons name={a.icon as any} size={24} color={a.color} />
                </View>
                <Text style={styles.tileLabel}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Recent Scans */}
          <View style={styles.sectionRow}>
            <Text style={styles.section}>Recent Scans</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/history')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>

          <GlassCard style={styles.recentCard}>
            <View style={styles.recentRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.recentTitle}>🍅  Tomato · Early Blight</Text>
                <Text style={styles.recentSub}>94% · 2 hours ago</Text>
              </View>
              <View style={[styles.dot, { backgroundColor: COLORS.warning }]} />
            </View>
          </GlassCard>

          <GlassCard style={styles.recentCard}>
            <View style={styles.recentRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.recentTitle}>🌽  Maize · Healthy</Text>
                <Text style={styles.recentSub}>98% · Yesterday</Text>
              </View>
              <View style={[styles.dot, { backgroundColor: COLORS.green }]} />
            </View>
          </GlassCard>

          {/* Scan Counter */}
          <GlassCard style={styles.counterCard}>
            <View style={styles.recentRow}>
              <Text style={styles.counterText}>
                🎫  <Text style={{ color: COLORS.green, fontWeight: '700' }}>{scansRemaining}</Text> scans remaining
              </Text>
              <TouchableOpacity onPress={() => router.push('/payments/buy-scans')}>
                <Text style={styles.buyMore}>Buy More →</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { padding: SPACING.xl, paddingBottom: 100 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: SPACING.lg,
  },
  greeting: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  name: { fontSize: 26, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.5 },
  headerIcons: { flexDirection: 'row', gap: SPACING.lg },
  weatherCard: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: SPACING.lg, paddingHorizontal: SPACING.lg,
  },
  weatherLine: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  temp: { fontSize: 32, fontWeight: '800', color: COLORS.textPrimary, marginTop: 4 },
  weatherSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  weatherRight: { alignItems: 'flex-end' },
  weatherLabel: { fontSize: 10, color: COLORS.textSecondary },
  weatherValue: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary, marginTop: 2 },
  statsRow: {
    flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.lg,
  },
  section: {
    fontSize: 16, fontWeight: '700', color: COLORS.textPrimary,
    marginTop: SPACING.xl, marginBottom: SPACING.md,
  },
  sectionRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: SPACING.xl, marginBottom: SPACING.md,
  },
  seeAll: { fontSize: 12, color: COLORS.green, fontWeight: '600' },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md,
  },
  tile: {
    width: '31%', alignItems: 'center', paddingVertical: SPACING.md,
    backgroundColor: COLORS.glass, borderColor: COLORS.border,
    borderWidth: 1, borderRadius: RADIUS.lg,
  },
  tileIcon: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, marginBottom: SPACING.sm,
  },
  tileLabel: { fontSize: 11, color: COLORS.textPrimary, fontWeight: '600' },
  recentCard: { marginBottom: SPACING.sm, paddingVertical: SPACING.md },
  recentRow: { flexDirection: 'row', alignItems: 'center' },
  recentTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  recentSub: { fontSize: 10, color: COLORS.textSecondary, marginTop: 2 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  counterCard: { marginTop: SPACING.lg, paddingVertical: SPACING.md },
  counterText: { fontSize: 13, color: COLORS.textPrimary },
  buyMore: { fontSize: 12, color: COLORS.green, fontWeight: '600' },
});
