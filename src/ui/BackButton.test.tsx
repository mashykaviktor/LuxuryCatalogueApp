import { TamaguiProvider } from '@tamagui/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { navigateBack } from '@/lib/navigation';
import { config } from '@/theme/tamagui.config';

import { BackButton } from './BackButton';

// navigateBack's own canGoBack/back/replace branching is already covered by
// navigation.test.ts — this file only needs to confirm BackButton is wired
// to it, not re-derive that fallback logic.
jest.mock('@/lib/navigation', () => ({ navigateBack: jest.fn() }));

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <TamaguiProvider config={config} defaultTheme="light">
      {children}
    </TamaguiProvider>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

test('the touch target is at least 48×48, not relying on hitSlop alone', async () => {
  await render(<BackButton />, { wrapper: Wrapper });

  const button = screen.getByRole('button', { name: 'Back' });
  expect(button.props.style).toMatchObject({ width: 48, height: 48 });
});

test('pressing the button invokes the shared back-navigation behavior', async () => {
  await render(<BackButton />, { wrapper: Wrapper });

  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));

  expect(navigateBack).toHaveBeenCalledTimes(1);
});
