import { TamaguiProvider } from '@tamagui/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { config } from '@/theme/tamagui.config';

import { Button } from './Button';

function Wrapper({ children }: { children: ReactNode }) {
  return <TamaguiProvider config={config} defaultTheme="light">{children}</TamaguiProvider>;
}

test('exposes an accessible button role and label', async () => {
  await render(<Button label="Try again" onPress={jest.fn()} />, { wrapper: Wrapper });

  expect(screen.getByRole('button', { name: 'Try again' })).toBeOnTheScreen();
});

test('an explicit accessibilityLabel overrides the visible label as the accessible name', async () => {
  await render(<Button label="Saved ✓" accessibilityLabel="Saved to wishlist" onPress={jest.fn()} />, {
    wrapper: Wrapper,
  });

  expect(screen.getByRole('button', { name: 'Saved to wishlist' })).toBeOnTheScreen();
});

test('calls onPress when enabled', async () => {
  const onPress = jest.fn();
  await render(<Button label="Try again" onPress={onPress} />, { wrapper: Wrapper });

  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

  expect(onPress).toHaveBeenCalledTimes(1);
});

test('a disabled button does not call onPress when pressed', async () => {
  const onPress = jest.fn();
  await render(<Button label="Try again" onPress={onPress} disabled />, { wrapper: Wrapper });

  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

  expect(onPress).not.toHaveBeenCalled();
});

test('a disabled button exposes accessibilityState.disabled', async () => {
  await render(<Button label="Try again" onPress={jest.fn()} disabled />, { wrapper: Wrapper });

  expect(screen.getByRole('button', { name: 'Try again' }).props.accessibilityState).toMatchObject({
    disabled: true,
  });
});

test('an enabled button does not expose accessibilityState.disabled as true', async () => {
  await render(<Button label="Try again" onPress={jest.fn()} />, { wrapper: Wrapper });

  expect(screen.getByRole('button', { name: 'Try again' }).props.accessibilityState).toMatchObject({
    disabled: false,
  });
});

test('a danger-tone button still exposes its role and label and invokes onPress', async () => {
  // Contrast of the danger fill against its label is contrast.test.ts's
  // job; this only closes the gap that no test previously rendered
  // tone="danger" through Button at all.
  const onPress = jest.fn();
  await render(<Button label="Remove" tone="danger" onPress={onPress} />, { wrapper: Wrapper });

  const button = screen.getByRole('button', { name: 'Remove' });
  await fireEvent.press(button);

  expect(button).toBeOnTheScreen();
  expect(onPress).toHaveBeenCalledTimes(1);
});
