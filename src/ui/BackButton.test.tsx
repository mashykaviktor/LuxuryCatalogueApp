import { TamaguiProvider } from '@tamagui/core';
import { render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { config } from '@/theme/tamagui.config';

import { BackButton } from './BackButton';

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <TamaguiProvider config={config} defaultTheme="light">
      {children}
    </TamaguiProvider>
  );
}

test('the touch target is at least 48×48, not relying on hitSlop alone', async () => {
  await render(<BackButton />, { wrapper: Wrapper });

  const button = screen.getByRole('button', { name: 'Back' });
  expect(button.props.style).toMatchObject({ width: 48, height: 48 });
});
