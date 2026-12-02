import { Text, View } from '@tamagui/core';
import { Pressable } from 'react-native';

export function Button({
  label,
  onPress,
  accessibilityLabel,
  accessibilityState,
}: {
  label: string;
  onPress: () => void;
  accessibilityLabel?: string;
  accessibilityState?: { selected?: boolean; disabled?: boolean };
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={accessibilityState}
    >
      <View
        backgroundColor="color"
        borderRadius="4"
        paddingHorizontal="20"
        paddingVertical="16"
        alignItems="center"
      >
        <Text fontFamily="body" fontSize="2" color="background" textTransform="uppercase">
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
