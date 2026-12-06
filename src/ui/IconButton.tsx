import { useTheme } from '@tamagui/core';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/theme/tamagui.config';

// Plain RN style, not a Tamagui size/space token prop — a non-scale number
// passed to a Tamagui numeric style prop can silently snap to the nearest
// token, which is the bug a hitSlop-only touch target previously had.
export function IconButton({
  children,
  onPress,
  accessibilityLabel,
  accessibilityState,
  disabled = false,
}: {
  children: ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
  accessibilityState?: { selected?: boolean; disabled?: boolean };
  disabled?: boolean;
}) {
  // ~15% alpha wash of the current theme's `color` token — no new token
  // needed, and it's never announced as a color choice, just a ripple tint.
  const rippleColor = `${useTheme().color.val}26`;

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ ...accessibilityState, disabled }}
      android_ripple={{ color: rippleColor, radius: MIN_TOUCH_TARGET / 2 }}
      style={({ pressed }) => ({
        width: MIN_TOUCH_TARGET,
        height: MIN_TOUCH_TARGET,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed && !disabled ? 0.8 : 1,
      })}
    >
      {/* The Pressable already carries accessibilityLabel — the icon itself
          must never be announced as a second, separate element. */}
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {children}
      </View>
    </Pressable>
  );
}
