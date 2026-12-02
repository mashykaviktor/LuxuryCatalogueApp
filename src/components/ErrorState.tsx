import { Text, View } from '@tamagui/core';
import { Pressable } from 'react-native';

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View alignItems="center" gap="16" paddingVertical="32">
      <Text fontFamily="body" fontSize="3" color="color">
        {message}
      </Text>
      <Pressable onPress={onRetry} accessibilityRole="button" accessibilityLabel="Try again">
        <View backgroundColor="color" borderRadius="4" paddingHorizontal="20" paddingVertical="12">
          <Text fontFamily="body" fontSize="2" color="background" textTransform="uppercase">
            Try again
          </Text>
        </View>
      </Pressable>
    </View>
  );
}
