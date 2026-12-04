import { createFont, createTamagui, createTokens } from '@tamagui/core';
import { Platform } from 'react-native';

const color = {
  ink: '#141210',
  ivory: '#F7F3EC',
  sand: '#E8E0D4',
  stone: '#8A8178',
  gold: '#A8843A',
  white: '#FFFFFF',
  error: '#9B2C2C',
  // Not in the brief's token table (which only specifies a light palette) —
  // minimal dark-mode-only surfaces derived from `ink`, kept out of the
  // light theme entirely.
  inkStrong: '#1C1A17',
  inkMuted: '#2E2B27',
};

const scale = { 0: 0, 4: 4, 8: 8, 12: 12, 16: 16, 20: 20, 24: 24, 32: 32, 48: 48 };
const radius = { 0: 0, 4: 4, 8: 8, 12: 12, pill: 999 };
const zIndex = { 0: 0, 1: 1, 2: 2 };

const tokens = createTokens({
  color,
  space: scale,
  // Reuses the brief's `space` scale for `size` — the brief only specifies
  // one numeric scale, and nothing in the MUST-scope screens needs a second.
  size: scale,
  radius,
  zIndex,
});

const headingFont = createFont({
  family: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' }),
  size: { 1: 18, 2: 20, 3: 24, 4: 28, 5: 32 },
  lineHeight: { 1: 24, 2: 26, 3: 30, 4: 34, 5: 38 },
  weight: { 1: '400' },
  letterSpacing: { 1: 0 },
});

const bodyFont = createFont({
  family: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
  size: { 1: 12, 2: 14, 3: 16, 4: 18 },
  lineHeight: { 1: 16, 2: 20, 3: 22, 4: 24 },
  weight: { 1: '400', 2: '600' },
  letterSpacing: { 1: 0 },
});

// Both themes expose the same keys per the brief; only the mapping to
// tokens differs.
const light = {
  background: tokens.color.ivory,
  backgroundStrong: tokens.color.white,
  backgroundMuted: tokens.color.sand,
  color: tokens.color.ink,
  colorMuted: tokens.color.stone,
  borderColor: tokens.color.sand,
  accent: tokens.color.gold,
  // ink-on-gold passes WCAG AA (~8:1); white-on-gold does not (~1.8:1).
  accentContrast: tokens.color.ink,
  danger: tokens.color.error,
};

const dark = {
  background: tokens.color.ink,
  backgroundStrong: tokens.color.inkStrong,
  backgroundMuted: tokens.color.inkMuted,
  color: tokens.color.ivory,
  colorMuted: tokens.color.stone,
  borderColor: tokens.color.inkMuted,
  accent: tokens.color.gold,
  accentContrast: tokens.color.ink,
  danger: tokens.color.error,
};

export const config = createTamagui({
  tokens,
  fonts: {
    heading: headingFont,
    body: bodyFont,
  },
  themes: { light, dark },
});

export type AppConfig = typeof config;

declare module '@tamagui/core' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TamaguiCustomConfig extends AppConfig {}
}

export default config;
