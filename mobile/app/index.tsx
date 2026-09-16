import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useUserStore } from '../store/userStore';
import { COLORS, GRADIENTS, TYPOGRAPHY } from '../lib/theme';

export default function SplashScreen() {
  const user = useUserStore((s) => s.user);
  const loading = useUserStore((s) => s.loading);
  const scale = useRef(new Animated.Value(0.8)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 40 }),
      Animated.timing(opacity, {
        toValue: 1, duration: 600, useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(glow, {
            toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glow, {
            toValue: 0, duration: 1200, easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ),
    ]).start();
  }, []);

  useEffect(() => {
    if (loading) return;
    const timer = setTimeout(() => {
      router.replace(user ? '/(tabs)' : '/(auth)/login');
    }, 1400);
    return () => clearTimeout(timer);
  }, [user, loading]);

  return (
    <LinearGradient colors={GRADIENTS.dark} style={styles.container}>
      <Animated.View style={{ transform: [{ scale }], opacity }}>
        <Text style={styles.logo}>GAIA</Text>
      </Animated.View>

      <Animated.Text style={[styles.subtitle, { opacity }]}>
        Global Agricultural{'
'}Intelligence Assistant
      </Animated.Text>

      <Animated.View
        style={[
          styles.pulse,
          {
            opacity: glow.interpolate({
              inputRange: [0, 1],
              outputRange: [0.2, 0.6],
            }),
            transform: [
              {
                scale: glow.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.4],
                }),
              },
            ],
          },
        ]}
      />

      <Text style={styles.footer}>Powered by Darkmoor Ltd</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  logo: {
    fontSize: 88,
    fontWeight: '900',
    letterSpacing: 6,
    color: COLORS.green,
    textShadowColor: 'rgba(0,230,118,0.7)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    letterSpacing: 3,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 22,
  },
  pulse: {
    position: 'absolute',
    top: '45%',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: COLORS.green,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    fontSize: 11,
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
});
