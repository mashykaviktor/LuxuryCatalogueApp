import { TamaguiProvider } from '@tamagui/core';
import { render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { config } from '@/theme/tamagui.config';

import { HeartGlyph } from './HeartGlyph';

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <TamaguiProvider config={config} defaultTheme="light">
      {children}
    </TamaguiProvider>
  );
}

test('renders an outline heart when unfilled', async () => {
  await render(<HeartGlyph filled={false} />, { wrapper: Wrapper });

  expect(screen.getByText('♡')).toBeOnTheScreen();
});

test('renders a filled heart when filled', async () => {
  await render(<HeartGlyph filled />, { wrapper: Wrapper });

  expect(screen.getByText('♥')).toBeOnTheScreen();
});
