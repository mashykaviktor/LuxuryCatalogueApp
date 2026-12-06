import glyphMap from '@react-native-vector-icons/ionicons/glyphmaps/Ionicons.json';
import { TamaguiProvider } from '@tamagui/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { config } from '@/theme/tamagui.config';

import { WishlistEmptyState } from './WishlistEmptyState';

// An Ionicons glyph renders as the font's actual private-use codepoint, not
// the Unicode ♡ character — resolved from the same public glyphmap the icon
// itself reads from.
const heartOutlineGlyph = String.fromCodePoint((glyphMap as Record<string, number>)['heart-outline']!);

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <TamaguiProvider config={config} defaultTheme="light">
      {children}
    </TamaguiProvider>
  );
}

test('shows the heading, supporting copy, and the browse action', async () => {
  const onBrowse = jest.fn();
  await render(<WishlistEmptyState onBrowse={onBrowse} />, { wrapper: Wrapper });

  expect(screen.getByText('Your wishlist is empty')).toBeOnTheScreen();
  expect(screen.getByText('Save the pieces you love.')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Browse the edit' }));
  expect(onBrowse).toHaveBeenCalledTimes(1);
});

test('the browse action has a 48×48 minimum touch target', async () => {
  await render(<WishlistEmptyState onBrowse={() => {}} />, { wrapper: Wrapper });

  const browse = screen.getByRole('button', { name: 'Browse the edit' });
  expect(browse.props.style).toMatchObject({ minWidth: 48, minHeight: 48 });
});

test('the decorative heart glyph is hidden from the accessibility tree', async () => {
  await render(<WishlistEmptyState onBrowse={() => {}} />, { wrapper: Wrapper });

  // getByText excludes inaccessible elements by default — this is exactly
  // the property under test, so it has to opt back in to find the glyph at
  // all before asserting it's actually marked hidden.
  const glyph = screen.getByText(heartOutlineGlyph, { includeHiddenElements: true });
  expect(glyph.props.accessibilityElementsHidden).toBe(true);
  expect(glyph.props.importantForAccessibility).toBe('no-hide-descendants');
});
