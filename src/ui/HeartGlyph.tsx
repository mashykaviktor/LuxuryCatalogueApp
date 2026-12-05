import { View, useTheme } from '@tamagui/core';

import { Icon } from '@/ui/Icon';

// Shared, presentational only — callers keep their own Pressable, onPress,
// haptics and accessibility props; this just renders the chip consistently
// wherever a wishlist heart appears (ProductCard's overlay, product
// detail's header). Fixed 28pt visual box — purely cosmetic. The actual
// 48×48 touch target is provided by each caller's own Pressable sizing
// (not by this component, and not by hitSlop alone).
const SIZE = 28;

export function HeartGlyph({ filled }: { filled: boolean }) {
  const theme = useTheme();

  return (
    <View
      width={SIZE}
      height={SIZE}
      borderRadius="pill"
      // A solid, theme-token chip instead of either a translucent dark
      // scrim (illegible over light product photography) or a bare glyph
      // with no backing shape (the inconsistency this component replaces).
      backgroundColor={filled ? 'color' : 'backgroundStrong'}
      alignItems="center"
      justifyContent="center"
    >
      {/* Selected state inverts to the `color` token background with a gold
          glyph — gold-on-ink is 5.36:1 (light theme); gold-on-ivory is
          3.15:1 (dark theme, `color` is ivory there). Both clear the 3:1
          non-text bar a decorative icon needs (see tamagui.config.ts's own
          `accent` comment for the same pairing, already used for the
          Members badge glyph) — this isn't body text, so 4.5:1 doesn't
          apply. */}
      <Icon
        name={filled ? 'heart' : 'heart-outline'}
        size={16}
        color={filled ? theme.accent.val : theme.color.val}
      />
    </View>
  );
}
