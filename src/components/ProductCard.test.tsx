import { TamaguiProvider } from '@tamagui/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Profiler, type ReactNode } from 'react';

import { fixtures } from '@/api/fixtures';
import { config } from '@/theme/tamagui.config';
import { useWishlistStore } from '@/store/wishlist';

import { ProductCard } from './ProductCard';

jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
}));

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <TamaguiProvider config={config} defaultTheme="light">
      {children}
    </TamaguiProvider>
  );
}

beforeEach(() => {
  useWishlistStore.setState({ ids: [] });
  jest.clearAllMocks();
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

  const heart = screen.getByRole('button', { name: `Add ${product.name} to wishlist` });
  expect(heart.props.accessibilityState).toMatchObject({ selected: false });

  await fireEvent.press(heart);

  expect(useWishlistStore.getState().ids).toEqual([product.id]);
  expect(
    screen.getByRole('button', { name: `Remove ${product.name} from wishlist` }).props
      .accessibilityState,
  ).toMatchObject({ selected: true });
});

test('the wishlist heart and the navigation control are independent, sibling controls', async () => {
  const product = fixtures[0]!;
  await render(<ProductCard product={product} />, { wrapper: Wrapper });

  const heart = screen.getByRole('button', { name: `Add ${product.name} to wishlist` });
  const card = screen.getByRole('button', { name: new RegExp(`^${product.brand}`) });

  expect(heart).not.toBe(card);
});

test('tapping the wishlist heart does not navigate to the product', async () => {
  const product = fixtures[0]!;
  await render(<ProductCard product={product} />, { wrapper: Wrapper });

  await fireEvent.press(screen.getByRole('button', { name: `Add ${product.name} to wishlist` }));

  expect(router.push).not.toHaveBeenCalled();
});

test('tapping the card navigates to the product, leaving the wishlist state untouched', async () => {
  const product = fixtures[0]!;
  await render(<ProductCard product={product} />, { wrapper: Wrapper });

  await fireEvent.press(screen.getByRole('button', { name: new RegExp(`^${product.brand}`) }));

  expect(router.push).toHaveBeenCalledWith(`/product/${product.id}`);
  expect(useWishlistStore.getState().ids).toEqual([]);
});

test('the wishlist heart has a 48×48 touch target, not just a smaller box plus hitSlop', async () => {
  const product = fixtures[0]!;
  await render(<ProductCard product={product} />, { wrapper: Wrapper });

  const heart = screen.getByRole('button', { name: `Add ${product.name} to wishlist` });
  expect(heart.props.style).toMatchObject({ width: 48, height: 48 });
});

test('toggling one card does not re-render an unrelated sibling card', async () => {
  // Measured, not inferred: React's own Profiler counts actual commits per
  // card. This is evidence for whether the per-product Zustand selectors
  // already prevent unnecessary re-renders — only add React.memo if this
  // ever starts failing.
  const [productA, productB] = [fixtures[0]!, fixtures[1]!];
  const renderCounts = { a: 0, b: 0 };

  function List() {
    return (
      <>
        <Profiler
          id="a"
          onRender={() => {
            renderCounts.a += 1;
          }}
        >
          <ProductCard product={productA} />
        </Profiler>
        <Profiler
          id="b"
          onRender={() => {
            renderCounts.b += 1;
          }}
        >
          <ProductCard product={productB} />
        </Profiler>
      </>
    );
  }

  await render(<List />, { wrapper: Wrapper });
  const countAAfterMount = renderCounts.a;
  const countBAfterMount = renderCounts.b;

  await fireEvent.press(screen.getByRole('button', { name: `Add ${productA.name} to wishlist` }));

  expect(renderCounts.a).toBeGreaterThan(countAAfterMount);
  expect(renderCounts.b).toBe(countBAfterMount);
});

test('renders a bundled local image, not a remote URI, for every product', async () => {
  // A require()'d local asset is a number in a real Metro bundle, or
  // jest-expo's own asset-mock object under test — neither carries a `uri`
  // field, which a Picsum/remote source always would. This proves the
  // component is wired to the local registry, not that an image actually
  // decodes on a device — see the native screenshot verification for that.
  for (const product of fixtures) {
    const { unmount } = await render(<ProductCard product={product} />, { wrapper: Wrapper });

    expect(screen.getByTestId('product-card-image').props.source).not.toEqual(
      expect.objectContaining({ uri: expect.any(String) }),
    );

    await unmount();
  }
});
