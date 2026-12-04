import { Text, View, styled } from '@tamagui/core';
import { Pressable } from 'react-native';

const ButtonFrame = styled(View, {
  name: 'ButtonFrame',
  borderRadius: '4',
  paddingHorizontal: '20',
  paddingVertical: '16',
  alignItems: 'center',
  variants: {
    tone: {
      primary: { backgroundColor: 'color' },
      // Fixed alert red regardless of theme — see `danger`'s own comment
      // in tamagui.config.ts.
      danger: { backgroundColor: 'danger' },
    },
    disabled: {
      true: { opacity: 0.5 },
    },
    // Driven by Pressable's own `pressed` render-prop rather than Tamagui's
    // built-in `press` pseudo state: the touch target is the outer
    // Pressable (needed for its accessibility props and disabled handling),
    // and Tamagui's `press` pseudo only activates on the component that
    // itself receives the touch, not one wrapped by a sibling/parent
    // Pressable.
    pressed: {
      true: { opacity: 0.8 },
    },
  },
  defaultVariants: {
    tone: 'primary',
  },
} as const);

const ButtonLabel = styled(Text, {
  name: 'ButtonLabel',
  fontFamily: 'body',
  fontSize: '2',
  textTransform: 'uppercase',
  variants: {
    tone: {
      primary: { color: 'background' },
      // `white`, not `background` — a danger fill is the same red in both
      // themes (see tamagui.config.ts), so its label needs a
      // theme-independent light color to match; verified in
      // contrast.test.ts ("danger button label (white) on the danger fill").
      danger: { color: 'white' },
    },
  },
  defaultVariants: {
    tone: 'primary',
  },
} as const);

export function Button({
  label,
  onPress,
  accessibilityLabel,
  accessibilityState,
  tone = 'primary',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  accessibilityLabel?: string;
  accessibilityState?: { selected?: boolean; disabled?: boolean };
  tone?: 'primary' | 'danger';
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ ...accessibilityState, disabled }}
    >
      {({ pressed }) => (
        <ButtonFrame tone={tone} disabled={disabled} pressed={pressed && !disabled}>
          <ButtonLabel tone={tone}>{label}</ButtonLabel>
        </ButtonFrame>
      )}
    </Pressable>
  );
}
