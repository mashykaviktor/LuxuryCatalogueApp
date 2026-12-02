import { Text, View } from '@tamagui/core';
import { Pressable } from 'react-native';

import { LinkText } from '@/ui/LinkText';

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
        <LinkText label={actionLabel} />
      </Pressable>
    </View>
  );
}
