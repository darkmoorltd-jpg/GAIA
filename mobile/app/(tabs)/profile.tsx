import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, GRADIENTS, TYPOGRAPHY } from '../../lib/theme';

export default function ProfileScreen() {
  return (
    <LinearGradient colors={GRADIENTS.dark} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: COLORS.textPrimary }}>
          Profile
        </Text>
        <Text style={{ fontSize: 13, color: COLORS.textSecondary, marginTop: 8 }}>
          Coming in Phase 2
        </Text>
      </SafeAreaView>
    </LinearGradient>
  );
}
