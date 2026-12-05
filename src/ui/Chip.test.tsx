import { TamaguiProvider } from '@tamagui/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { config } from '@/theme/tamagui.config';

import { Chip, chipState } from './Chip';

function Wrapper({ children }: { children: ReactNode }) {
  return <TamaguiProvider config={config} defaultTheme="light">{children}</TamaguiProvider>;
}

test('exposes an accessible button role and label', async () => {
  await render(<Chip label="Watches" selected={false} onPress={jest.fn()} />, { wrapper: Wrapper });

  expect(screen.getByRole('button', { name: 'Watches' })).toBeOnTheScreen();
});

test('reflects selected state via accessibilityState, not just visually', async () => {
  await render(<Chip label="Watches" selected onPress={jest.fn()} />, { wrapper: Wrapper });

  expect(screen.getByRole('button', { name: 'Watches' }).props.accessibilityState).toMatchObject({
    selected: true,
  });
});

test('an unselected chip exposes selected: false', async () => {
  await render(<Chip label="Watches" selected={false} onPress={jest.fn()} />, { wrapper: Wrapper });

  expect(screen.getByRole('button', { name: 'Watches' }).props.accessibilityState).toMatchObject({
    selected: false,
  });
});

test('calls onPress regardless of current selected state', async () => {
  const onPress = jest.fn();
  await render(<Chip label="Watches" selected={false} onPress={onPress} />, { wrapper: Wrapper });

  await fireEvent.press(screen.getByRole('button', { name: 'Watches' }));

  expect(onPress).toHaveBeenCalledTimes(1);
});

// chipState is the pure precedence rule behind the chip's visual state;
// testing it directly avoids asserting on ChipFrame/ChipLabel's internal
// styling, which brittle-couples a test to implementation detail.
test('is "default" when neither selected nor pressed', () => {
  expect(chipState(false, false)).toBe('default');
});

test('is "pressed" while pressed and not selected', () => {
  expect(chipState(false, true)).toBe('pressed');
});

test('is "selected" when selected and not pressed', () => {
  expect(chipState(true, false)).toBe('selected');
});

test('selected takes precedence over pressed when both are true', () => {
  expect(chipState(true, true)).toBe('selected');
});
