import { Text } from '@tamagui/core';

/** Visual-only — wrap in a `Pressable` for an onPress action, or in
 * expo-router's `Link` for navigation. */
export function LinkText({ label }: { label: string }) {
  return (
    <Text fontFamily="body" fontSize="2" color="accent" textTransform="uppercase">
      {label}
    </Text>
  );
}
