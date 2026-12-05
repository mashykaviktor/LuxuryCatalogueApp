import { Text, View, styled } from '@tamagui/core';
import { Pressable } from 'react-native';

// A single `state` variant (rather than independent `selected`/`pressed`
// booleans) so there's no variant-merge-order question when both would
// otherwise apply at once — selected always wins over pressed, matching the
// original ternary this replaced.
type ChipState = 'default' | 'selected' | 'pressed';

const ChipFrame = styled(View, {
  name: 'ChipFrame',
  borderColor: 'borderColor',
  borderWidth: 1,
  borderRadius: 'pill',
  paddingHorizontal: '16',
  paddingVertical: '8',
  variants: {
    state: {
      default: { backgroundColor: 'background' },
      selected: { backgroundColor: 'color', borderColor: 'color' },
      pressed: { backgroundColor: 'backgroundMuted' },
    },
  },
  defaultVariants: {
    state: 'default',
  },
} as const);

const ChipLabel = styled(Text, {
  name: 'ChipLabel',
  fontFamily: 'body',
  fontSize: '2',
  variants: {
    state: {
      default: { color: 'color' },
      selected: { color: 'background' },
      pressed: { color: 'color' },
    },
  },
  defaultVariants: {
    state: 'default',
  },
} as const);

export function chipState(selected: boolean, pressed: boolean): ChipState {
  if (selected) return 'selected';
  if (pressed) return 'pressed';
  return 'default';
}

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
      {({ pressed }) => {
        const state = chipState(selected, pressed);
        return (
          <ChipFrame state={state}>
            <ChipLabel state={state}>{label}</ChipLabel>
          </ChipFrame>
        );
      }}
    </Pressable>
  );
}
