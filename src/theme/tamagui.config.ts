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
  // Text-safe variants of brief-specified colors that fail WCAG AA at small
  // text sizes on their own theme's background (verified in
  // contrast.test.ts, which asserts the actual numbers rather than these
  // comments). Each is the brief's own color, darkened/lightened just
  // enough to clear 4.5:1 — kept as a separate token rather than changing
  // `gold`/`stone`/`error` themselves, since those still need to serve their
  // original (not-necessarily-text) role unchanged: `gold` as the
  // decorative accent (large glyphs, fills — only needs the UI-indicator
  // 3:1 bar), `stone` as dark theme's already-passing muted text, `error` as
  // the fixed alert red used for fills regardless of theme.
  goldText: '#866A2E', // gold darkened for light-theme small text (4.61:1 on ivory, vs gold's own 3.15:1)
  stoneText: '#746C65', // stone darkened for light-theme muted text (4.66:1 on ivory, vs stone's own 3.46:1)
  errorText: '#B76767', // error lightened for dark-theme danger text (4.58:1 on ink, vs error's own 2.48:1)
};

// Authoritative source for the minimum interactive touch target (Apple HIG /
// Material both specify 48pt/dp). Consumers that need a real Pressable
// hitbox import this directly rather than going through the token scale,
// which avoids the token-snapping bug where a non-scale number silently
// rounds to the nearest token.
export const MIN_TOUCH_TARGET = 48;

const scale = { 0: 0, 4: 4, 8: 8, 12: 12, 16: 16, 20: 20, 24: 24, 32: 32, [MIN_TOUCH_TARGET]: MIN_TOUCH_TARGET };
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
// tokens differs. Two keys are deliberately NOT the same literal color in
// both themes, unlike the rest: `colorMuted` and `accentText`/`dangerText`
// use the darkened/lightened `*Text` tokens above where the brief's plain
// color would fail small-text contrast on that theme's background, and the
// brief's own color everywhere it already passes. See contrast.test.ts for
// the actual verified ratios driving each choice.
const light = {
  background: tokens.color.ivory,
  backgroundStrong: tokens.color.white,
  backgroundMuted: tokens.color.sand,
  color: tokens.color.ink,
  colorMuted: tokens.color.stoneText, // plain `stone` is 3.46:1 on ivory — fails AA
  borderColor: tokens.color.sand,
  // Decorative accent: large glyphs/fills only (3.15:1 on ivory clears the
  // 3:1 non-text/large-text bar but not 4.5:1) — never use for small text.
  accent: tokens.color.gold,
  // ink-on-gold is 5.36:1 (passes AA); white-on-gold is 3.48:1 (fails).
  accentContrast: tokens.color.ink,
  // Small-text-safe accent (badges, links): plain `gold` fails AA here.
  accentText: tokens.color.goldText,
  // Fixed alert red for fills (swipe-to-remove, a prospective danger
  // button) — same value in both themes on purpose, unlike `colorMuted`/
  // `accentText` above; a button needs a consistently "alert-strength" red
  // regardless of theme, not a text-contrast-tuned one.
  danger: tokens.color.error,
  // Small-text-safe danger (Badge "Sold out" etc.): plain `error` already
  // passes AA on ivory (6.80:1), so this is just `danger` itself here.
  dangerText: tokens.color.error,
};

const dark = {
  background: tokens.color.ink,
  backgroundStrong: tokens.color.inkStrong,
  backgroundMuted: tokens.color.inkMuted,
  color: tokens.color.ivory,
  colorMuted: tokens.color.stone, // 4.89:1 on ink — passes AA as-is here
  borderColor: tokens.color.inkMuted,
  accent: tokens.color.gold,
  accentContrast: tokens.color.ink,
  // 5.36:1 on ink — plain `gold` already passes AA here (unlike on ivory).
  accentText: tokens.color.gold,
  danger: tokens.color.error,
  // Plain `error` is 2.48:1 on ink — fails badly. `errorText` is the same
  // red lightened just enough to clear 4.5:1 (4.58:1).
  dangerText: tokens.color.errorText,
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
