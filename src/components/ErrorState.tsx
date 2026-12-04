import { Text, View } from '@tamagui/core';

import { Button } from '@/ui/Button';

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View alignItems="center" gap="16" paddingVertical="32">
      <Text fontFamily="body" fontSize="3" color="color">
        {message}
      </Text>
      <Button label="Try again" onPress={onRetry} />
    </View>
  );
}
