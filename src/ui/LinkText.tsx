import { Text } from '@tamagui/core';

/** Visual-only — wrap in a `Pressable` for an onPress action, or in
 * expo-router's `Link` for navigation. */
export function LinkText({ label }: { label: string }) {
  // accentText, not accent — this renders as small text, which plain
  // `accent` fails WCAG AA on in light mode (see contrast.test.ts).
  return (
    <Text fontFamily="body" fontSize="2" color="accentText" textTransform="uppercase">
      {label}
    </Text>
  );
}
