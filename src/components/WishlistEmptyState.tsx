import { Text, View, useTheme } from '@tamagui/core';
import { Pressable } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/theme/tamagui.config';
import { Icon } from '@/ui/Icon';
import { LinkText } from '@/ui/LinkText';

export function WishlistEmptyState({ onBrowse }: { onBrowse: () => void }) {
  const theme = useTheme();

  return (
    <View alignItems="center" gap="16" paddingVertical="32" paddingHorizontal="32">
      {/* Decorative only — the heading below already says everything a
          screen reader needs; exposing this glyph too would announce the
          same "empty wishlist" idea twice with no extra information. */}
      <Icon
        name="heart-outline"
        size={32}
        color={theme.colorMuted.val}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      <Text fontFamily="heading" fontSize="3" color="color" textAlign="center">
        Your wishlist is empty
      </Text>
      <Text fontFamily="body" fontSize="2" color="colorMuted" textAlign="center">
        Save the pieces you love.
      </Text>
      <Pressable
        onPress={onBrowse}
        accessibilityRole="button"
        accessibilityLabel="Browse the edit"
        // The text itself renders well under 48pt tall — a real minimum via
        // style (not hitSlop) gives it the same touch target the icon
        // controls get, without changing its visible size or position.
        style={{
          minWidth: MIN_TOUCH_TARGET,
          minHeight: MIN_TOUCH_TARGET,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <LinkText label="Browse the edit" />
      </Pressable>
    </View>
  );
}
