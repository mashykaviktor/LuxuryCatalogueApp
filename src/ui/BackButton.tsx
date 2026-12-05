import { Text, View } from '@tamagui/core';
import { Pressable } from 'react-native';

import { navigateBack } from '@/lib/navigation';

// Fixed 28pt glyph box + 8pt hitSlop keeps the tappable area at the
// platform-recommended 44pt/48dp minimum regardless of the chevron's
// rendered size. One component, used by every screen that has a back
// control, instead of each screen duplicating the same Pressable.
const SIZE = 28;

export function BackButton() {
  return (
    <Pressable onPress={navigateBack} accessibilityRole="button" accessibilityLabel="Back" hitSlop={8}>
      <View width={SIZE} height={SIZE} alignItems="center" justifyContent="center">
        {/* A chevron is an icon, not text content — capping its scale (unlike
            the screen's actual text) keeps the touch target's glyph legible
            without the box itself needing to grow. */}
        <Text fontFamily="body" fontSize="4" color="color" maxFontSizeMultiplier={1.3}>
          ‹
        </Text>
      </View>
    </Pressable>
  );
}
