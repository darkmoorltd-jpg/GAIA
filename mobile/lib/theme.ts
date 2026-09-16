/**
 * GAIA Design System
 * Dark-first, glowing, glassmorphic, premium agritech.
 */

export const COLORS = {
  // ── Backgrounds ──
  bgDeep: '#0A0F14',
  bgMid: '#0F2027',
  bgLight: '#203A43',
  bgAccent: '#2C5364',

  // ── Brand green (primary) ──
  green: '#00E676',
  greenGlow: '#69F0AE',
  greenDark: '#00C853',
  greenDeep: '#008B3E',

  // ── Semantic ──
  danger: '#FF3B30',
  dangerDark: '#C62828',
  warning: '#FFB020',
  warningDark: '#E65100',
  info: '#0A84FF',
  infoDark: '#0D47A1',
  purple: '#7C4DFF',
  purpleDark: '#4A148C',
  success: '#00E676',

  // ── Text ──
  textPrimary: '#FFFFFF',
  textSecondary: '#B0BEC5',
  textMuted: '#546E7A',
  textDisabled: '#37474F',

  // ── Surfaces ──
  glass: 'rgba(255,255,255,0.06)',
  glassLight: 'rgba(255,255,255,0.10)',
  glassDark: 'rgba(0,0,0,0.25)',
  border: 'rgba(255,255,255,0.10)',
  borderActive: 'rgba(0,230,118,0.40)',
};

export const GRADIENTS = {
  hero: ['#00E676', '#008B3E'] as const,
  dark: ['#0F2027', '#203A43', '#2C5364'] as const,
  danger: ['#FF3B30', '#C62828'] as const,
  warning: ['#FFB020', '#E65100'] as const,
  purple: ['#4A148C', '#7C4DFF'] as const,
  blue: ['#0D47A1', '#1976D2'] as const,
  glow: ['rgba(0,230,118,0.25)', 'rgba(0,230,118,0.05)'] as const,
};

export const SPACING = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48,
};

export const RADIUS = {
  sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, pill: 999,
};

export const SHADOWS = {
  glow: {
    shadowColor: '#00E676',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 16,
  },
  glowSoft: {
    shadowColor: '#00E676',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 8,
  },
  glass: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const TYPOGRAPHY = {
  hero: { fontSize: 42, fontWeight: '900' as const, letterSpacing: -1.5 },
  h1: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.8 },
  h2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.5 },
  h3: { fontSize: 18, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '500' as const },
  bodyBold: { fontSize: 15, fontWeight: '700' as const },
  caption: { fontSize: 12, fontWeight: '500' as const },
  micro: { fontSize: 10, fontWeight: '600' as const, letterSpacing: 0.5 },
  mono: { fontSize: 14, fontFamily: 'Courier' as const, fontWeight: '700' as const },
};
