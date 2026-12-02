import { Text, View } from '@tamagui/core';
import { Pressable } from 'react-native';

export function EmptyState({
  message,
  actionLabel,
  onAction,
}: {
  message: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <View alignItems="center" gap="16" paddingVertical="32">
      <Text fontFamily="body" fontSize="3" color="colorMuted">
        {message}
      </Text>
      <Pressable onPress={onAction} accessibilityRole="button" accessibilityLabel={actionLabel}>
        <Text fontFamily="body" fontSize="2" color="accent" textTransform="uppercase">
          {actionLabel}
        </Text>
      </Pressable>
    </View>
  );
}
