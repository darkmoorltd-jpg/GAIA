import React from 'react';
import { Text, StyleSheet, TextStyle } from 'react-native';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../lib/theme';

interface GradientTextProps {
  text: string;
  style?: TextStyle;
  colors?: readonly [string, string, ...string[]];
}

export const GradientText: React.FC<GradientTextProps> = ({
  text,
  style,
  colors = [COLORS.green, COLORS.greenGlow, COLORS.green],
}) => {
  return (
    <MaskedView
      maskElement={
        <Text style={[styles.text, style]}>
          {text}
        </Text>
      }
    >
      <LinearGradient
        colors={colors as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={[styles.text, style, { opacity: 0 }]}>
          {text}
        </Text>
      </LinearGradient>
    </MaskedView>
  );
};

const styles = StyleSheet.create({
  text: {
    fontSize: 42,
    fontWeight: '900',
  },
});
