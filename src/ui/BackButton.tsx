import { Text } from '@tamagui/core';
import { Pressable } from 'react-native';

import { navigateBack } from '@/lib/navigation';

// The Pressable itself is sized to the 48×48 touch target (plain RN style,
// not a Tamagui token prop, so there's no risk of a non-scale number
// silently snapping to the nearest token) — relying on hitSlop alone to
// reach 48 from a smaller visual box was the bug this replaced. The
// chevron glyph renders centered within it at its original visual size.
// One component, used by every screen that has a back control, instead of
// each screen duplicating the same Pressable.
const TOUCH_SIZE = 48;

export function BackButton() {
  return (
    <Pressable
      onPress={navigateBack}
      accessibilityRole="button"
      accessibilityLabel="Back"
      style={{ width: TOUCH_SIZE, height: TOUCH_SIZE, alignItems: 'center', justifyContent: 'center' }}
    >
      {/* A chevron is an icon, not text content — capping its scale (unlike
          the screen's actual text) keeps the glyph legible without the
          touch target needing to grow with it. */}
      <Text fontFamily="body" fontSize="4" color="color" maxFontSizeMultiplier={1.3}>
        ‹
      </Text>
    </Pressable>
  );
}
