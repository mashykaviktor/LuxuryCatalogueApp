import { Text } from '@tamagui/core';

export function Badge({
  label,
  tone = 'muted',
  size = '1',
}: {
  label: string;
  tone?: 'muted' | 'accent' | 'danger';
  size?: '1' | '2';
}) {
  return (
    <Text
      fontFamily="body"
      fontSize={size}
      textTransform="uppercase"
      color={tone === 'accent' ? 'accent' : tone === 'danger' ? 'danger' : 'colorMuted'}
    >
      {label}
    </Text>
  );
}
