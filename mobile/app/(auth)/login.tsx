import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, GRADIENTS } from '../../lib/theme';

export default function LoginScreen() {
  return (
    <LinearGradient colors={GRADIENTS.dark} style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <Text style={styles.logo}>GAIA</Text>
        <Text style={styles.subtitle}>Authentication arriving in Phase 2</Text>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logo: {
    fontSize: 56, fontWeight: '900', color: COLORS.green,
    textShadowColor: 'rgba(0,230,118,0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 24,
  },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 12 },
});
