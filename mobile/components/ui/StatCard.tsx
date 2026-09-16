import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { GlassCard } from './GlassCard';
import { COLORS, TYPOGRAPHY, SPACING } from '../../lib/theme';

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  accent?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  icon,
  label,
  value,
  accent = COLORS.green,
}) => {
  return (
    <GlassCard style={styles.card}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.value, { color: accent }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  icon: {
    fontSize: 28,
    marginBottom: SPACING.sm,
  },
  value: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 2,
  },
  label: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '500',
    textAlign: 'center',
  },
});
