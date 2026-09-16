import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlowButton } from '../../components/ui/GlowButton';
import { COLORS, GRADIENTS, SPACING } from '../../lib/theme';

export default function WelcomeScreen() {
  return (
    <LinearGradient colors={GRADIENTS.dark} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.container}>
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={styles.logo}>GAIA</Text>
            <Text style={styles.tagline}>
              The AI crop doctor{'
'}in your pocket.
            </Text>

            <View style={styles.features}>
              <Feature icon="scan-outline" text="Scan any crop in 3 seconds" />
              <Feature icon="bug-outline" text="Identify 102 pest species" />
              <Feature icon="earth-outline" text="Analyse soil & livestock" />
              <Feature icon="cloud-offline-outline" text="Works offline, anywhere" />
            </View>
          </View>

          <GlowButton
            label="Get Started"
            sublabel="30 free scans · No card needed"
            onPress={() => router.push('/(auth)/signup')}
          />

          <TouchableOpacity
            onPress={() => router.push('/(auth)/login')}
            style={{ marginTop: SPACING.lg, alignItems: 'center' }}
          >
            <Text style={styles.bottomText}>
              Already have an account?{' '}
              <Text style={{ color: COLORS.green, fontWeight: '700' }}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const Feature = ({ icon, text }: { icon: any; text: string }) => (
  <View style={styles.featureRow}>
    <View style={styles.featureIcon}>
      <Ionicons name={icon} size={18} color={COLORS.green} />
    </View>
    <Text style={styles.featureText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, padding: SPACING.xl },
  logo: {
    fontSize: 72, fontWeight: '900', color: COLORS.green,
    letterSpacing: 5, textAlign: 'center',
    textShadowColor: 'rgba(0,230,118,0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 32,
  },
  tagline: {
    fontSize: 18, color: COLORS.textSecondary, textAlign: 'center',
    marginTop: SPACING.lg, lineHeight: 26, fontWeight: '500',
  },
  features: { marginTop: 60, gap: SPACING.lg },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  featureIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(0,230,118,0.12)',
    borderWidth: 1, borderColor: 'rgba(0,230,118,0.3)',
    alignItems: 'center', justifyContent: 'center',
  },
  featureText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '500' },
  bottomText: { color: COLORS.textSecondary, fontSize: 14 },
});
