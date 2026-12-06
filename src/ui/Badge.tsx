import { Text, styled } from '@tamagui/core';

const BadgeLabel = styled(Text, {
  name: 'BadgeLabel',
  fontFamily: 'body',
  textTransform: 'uppercase',
  variants: {
    tone: {
      muted: { color: 'colorMuted' },
      // Small text — accentText, not accent (see tamagui.config.ts and
      // contrast.test.ts's "accent-colored small text" assertion).
      accent: { color: 'accentText' },
      danger: { color: 'dangerText' },
    },
    size: {
      '1': { fontSize: '1' },
      '2': { fontSize: '2' },
    },
  },
  defaultVariants: {
    tone: 'muted',
    size: '1',
  },
} as const);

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
    <BadgeLabel tone={tone} size={size}>
      {label}
    </BadgeLabel>
  );
}
