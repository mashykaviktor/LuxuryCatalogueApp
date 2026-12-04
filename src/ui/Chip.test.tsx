import { TamaguiProvider } from '@tamagui/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { config } from '@/theme/tamagui.config';

import { Chip } from './Chip';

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
