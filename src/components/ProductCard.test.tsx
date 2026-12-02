import { TamaguiProvider } from '@tamagui/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { fixtures } from '@/api/fixtures';
import { config } from '@/theme/tamagui.config';
import { useWishlistStore } from '@/store/wishlist';

import { ProductCard } from './ProductCard';

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <TamaguiProvider config={config} defaultTheme="light">
      {children}
    </TamaguiProvider>
  );
}

beforeEach(() => {
  useWishlistStore.setState({ ids: [] });
});

test('a sold-out product shows a "Sold out" badge, not "Members"', async () => {
  const soldOut = fixtures.find((product) => product.stock === 0 && product.membersOnly)!;
  await render(<ProductCard product={soldOut} />, { wrapper: Wrapper });

  expect(screen.getByText('Sold out')).toBeOnTheScreen();
  expect(screen.queryByText('Members')).not.toBeOnTheScreen();
});

test('an in-stock members-only product shows a "Members" badge', async () => {
  const membersOnly = fixtures.find((product) => product.stock > 0 && product.membersOnly)!;
  await render(<ProductCard product={membersOnly} />, { wrapper: Wrapper });

  expect(screen.getByText('Members')).toBeOnTheScreen();
  expect(screen.queryByText('Sold out')).not.toBeOnTheScreen();
});

test('an in-stock, non-members product shows no badge', async () => {
  const plain = fixtures.find((product) => product.stock > 0 && !product.membersOnly)!;
  await render(<ProductCard product={plain} />, { wrapper: Wrapper });

  expect(screen.queryByText('Members')).not.toBeOnTheScreen();
  expect(screen.queryByText('Sold out')).not.toBeOnTheScreen();
});

test('the wishlist heart reflects and toggles the store state', async () => {
  const product = fixtures[0]!;
  await render(<ProductCard product={product} />, { wrapper: Wrapper });

  const heart = screen.getByRole('button', { name: 'Wishlist' });
  expect(heart.props.accessibilityState).toMatchObject({ selected: false });

  await fireEvent.press(heart);

  expect(useWishlistStore.getState().ids).toEqual([product.id]);
  expect(screen.getByRole('button', { name: 'Wishlist' }).props.accessibilityState).toMatchObject({
    selected: true,
  });
});
