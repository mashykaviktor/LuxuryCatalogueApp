import glyphMap from '@react-native-vector-icons/ionicons/glyphmaps/Ionicons.json';
import { TamaguiProvider } from '@tamagui/core';
import { render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { config } from '@/theme/tamagui.config';

import { HeartGlyph } from './HeartGlyph';

// An Ionicons glyph renders as the font's actual private-use codepoint, not
// the Unicode ♥/♡ characters — resolving the real codepoint from the same
// public glyphmap the icon itself reads from is what makes this a behavior
// assertion (which glyph painted) rather than an implementation-style one.
const heartGlyph = String.fromCodePoint((glyphMap as Record<string, number>)['heart']!);
const heartOutlineGlyph = String.fromCodePoint((glyphMap as Record<string, number>)['heart-outline']!);

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <TamaguiProvider config={config} defaultTheme="light">
      {children}
    </TamaguiProvider>
  );
}

test('renders an outline heart when unfilled', async () => {
  await render(<HeartGlyph filled={false} />, { wrapper: Wrapper });

  expect(screen.getByText(heartOutlineGlyph)).toBeOnTheScreen();
});

test('renders a filled heart when filled', async () => {
  await render(<HeartGlyph filled />, { wrapper: Wrapper });

  expect(screen.getByText(heartGlyph)).toBeOnTheScreen();
});
