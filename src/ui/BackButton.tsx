import { Text } from '@tamagui/core';

import { navigateBack } from '@/lib/navigation';
import { IconButton } from '@/ui/IconButton';

// One component, used by every screen that has a back control, instead of
// each screen duplicating the same Pressable.
export function BackButton() {
  return (
    <IconButton onPress={navigateBack} accessibilityLabel="Back">
      {/* A chevron is an icon, not text content — capping its scale (unlike
          the screen's actual text) keeps the glyph legible without the
          touch target needing to grow with it. */}
      <Text fontFamily="body" fontSize="4" color="color" maxFontSizeMultiplier={1.3}>
        ‹
      </Text>
    </IconButton>
  );
}
