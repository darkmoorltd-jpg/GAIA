import React from 'react';
import {
  Text, StyleSheet, Pressable, ViewStyle,
  ActivityIndicator, View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { COLORS, GRADIENTS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../lib/theme';

interface GlowButtonProps {
  label: string;
  sublabel?: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'danger' | 'warning' | 'purple' | 'blue';
  style?: ViewStyle;
}

export const GlowButton: React.FC<GlowButtonProps> = ({
  label,
  sublabel,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
}) => {
  const gradient = {
    primary: GRADIENTS.hero,
    danger: GRADIENTS.danger,
    warning: GRADIENTS.warning,
    purple: GRADIENTS.purple,
    blue: GRADIENTS.blue,
  }[variant];

  const handlePress = () => {
    if (disabled || loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        style,
        { opacity: disabled ? 0.5 : pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
      ]}
    >
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.button}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <View style={styles.content}>
            <Text style={styles.label}>{label}</Text>
            {sublabel && <Text style={styles.sublabel}>{sublabel}</Text>}
          </View>
        )}
      </LinearGradient>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xl,
    minHeight: 64,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.glow,
  },
  content: {
    alignItems: 'center',
  },
  label: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  sublabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
});
