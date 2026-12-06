import { AA_LARGE_TEXT_OR_UI, AA_TEXT, contrastRatio } from './contrast';
import { config } from './tamagui.config';

test('identical colors have a 1:1 ratio', () => {
  expect(contrastRatio('#141210', '#141210')).toBeCloseTo(1, 2);
});

test('black on white is the maximum 21:1 ratio', () => {
  expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
});

test('the ratio is symmetric in its two arguments', () => {
  expect(contrastRatio('#A8843A', '#F7F3EC')).toBeCloseTo(contrastRatio('#F7F3EC', '#A8843A'), 5);
});

// The audit below checks the actual color pairs the app renders, pulled
// straight from the shipped theme config rather than re-typed hex — a token
// edited in tamagui.config.ts without updating this file fails here, not
// just in a hand-eyeballed screenshot. Each pair names the real UI it backs
// and the WCAG criterion that applies to it: 1.4.3 (4.5:1) for text at
// normal sizes, 1.4.11 (3:1) for large text and essential non-text UI
// indicators (icon glyphs, not prose).
const themes = config.themes;

function hex(variable: { val: string }): string {
  return variable.val;
}

describe.each(['light', 'dark'] as const)('%s theme', (themeName) => {
  const theme = themes[themeName];

  test('primary text on the screen background (headings, prices, body copy)', () => {
    expect(contrastRatio(hex(theme.color), hex(theme.background))).toBeGreaterThanOrEqual(AA_TEXT);
  });

  test('muted text on the screen background (brand labels, "Loading…", empty states)', () => {
    expect(contrastRatio(hex(theme.colorMuted), hex(theme.background))).toBeGreaterThanOrEqual(AA_TEXT);
  });

  test('decorative accent clears at least the large-text/UI-indicator bar (wishlist heart glyph)', () => {
    // Only light mode actually needs the accent/accentText split: gold on
    // ivory (3.15:1) clears this 3:1 bar but not full text contrast, so the
    // heart glyph (a large, non-prose UI indicator) uses `accent` while
    // small text uses `accentText` instead. Gold on ink (dark mode) already
    // clears full text contrast on its own, which is exactly why dark's
    // `accentText` just reuses `accent` — see tamagui.config.ts.
    expect(contrastRatio(hex(theme.accent), hex(theme.background))).toBeGreaterThanOrEqual(AA_LARGE_TEXT_OR_UI);
  });

  test('accent-colored small text clears full text contrast (Badge "Members", LinkText)', () => {
    expect(contrastRatio(hex(theme.accentText), hex(theme.background))).toBeGreaterThanOrEqual(AA_TEXT);
  });

  test('danger-colored small text clears full text contrast (Badge "Sold out")', () => {
    expect(contrastRatio(hex(theme.dangerText), hex(theme.background))).toBeGreaterThanOrEqual(AA_TEXT);
  });

  test('primary button label on its own fill', () => {
    expect(contrastRatio(hex(theme.background), hex(theme.color))).toBeGreaterThanOrEqual(AA_TEXT);
  });

  test('danger button label (white) on the danger fill', () => {
    expect(contrastRatio('#FFFFFF', hex(theme.danger))).toBeGreaterThanOrEqual(AA_TEXT);
  });

  test('selected chip label on its own fill', () => {
    expect(contrastRatio(hex(theme.background), hex(theme.color))).toBeGreaterThanOrEqual(AA_TEXT);
  });

  test('pressed chip label on the pressed fill', () => {
    expect(contrastRatio(hex(theme.color), hex(theme.backgroundMuted))).toBeGreaterThanOrEqual(AA_TEXT);
  });
});
