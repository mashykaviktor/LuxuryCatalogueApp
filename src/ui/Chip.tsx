import { Text, View } from '@tamagui/core';
import { Pressable } from 'react-native';

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
    >
      {({ pressed }) => (
        <View
          backgroundColor={selected ? 'color' : pressed ? 'backgroundMuted' : 'background'}
          borderColor="borderColor"
          borderWidth={1}
          borderRadius="pill"
          paddingHorizontal="16"
          paddingVertical="8"
        >
          <Text
            fontFamily="body"
            fontSize="2"
            color={selected ? 'background' : 'color'}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
