import { TamaguiProvider } from '@tamagui/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { ApiProvider, productKeys } from '@/api/queries';
import { createCatalogueApi, type CatalogueApi } from '@/api/client';
import { fixtures } from '@/api/fixtures';
import { config, MIN_TOUCH_TARGET } from '@/theme/tamagui.config';
import { useWishlistStore } from '@/store/wishlist';

import Catalogue from '@/app/index';

beforeEach(() => {
  useWishlistStore.setState({ ids: [] });
});

async function renderCatalogue(products: unknown = fixtures) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const api = createCatalogueApi({ latencyMs: 0, products });

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <TamaguiProvider config={config} defaultTheme="light">
        <QueryClientProvider client={queryClient}>
          <ApiProvider api={api}>{children}</ApiProvider>
        </QueryClientProvider>
      </TamaguiProvider>
    );
  }

  return render(<Catalogue />, { wrapper: Wrapper });
}

test('shows a loading state, then the products', async () => {
  await renderCatalogue();

  expect(screen.getByLabelText('Loading products')).toBeOnTheScreen();

  await waitFor(() => {
    expect(screen.getByLabelText(fixtures[0]!.brand, { exact: false })).toBeOnTheScreen();
  });
});

test('filtering by a chip shows only that category', async () => {
  await renderCatalogue();

  await waitFor(() => {
    expect(screen.getByLabelText(fixtures[0]!.brand, { exact: false })).toBeOnTheScreen();
  });

  await fireEvent.press(screen.getByRole('button', { name: 'Watches' }));

  await waitFor(() => {
    const watch = fixtures.find((product) => product.category === 'watches')!;
    expect(screen.getByLabelText(watch.brand, { exact: false })).toBeOnTheScreen();
  });

  const bag = fixtures.find((product) => product.category === 'bags')!;
  expect(screen.queryByLabelText(bag.brand, { exact: false })).not.toBeOnTheScreen();
});

test('shows an error state with a retry action', async () => {
  await renderCatalogue([{ not: 'a valid product' }]);

  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'Try again' })).toBeOnTheScreen();
  });
});

test('a failed background refetch keeps showing already-cached products, not a blocking error', async () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  // Seeds the cache directly (as if a prior successful fetch already
  // happened), then gives the screen an api that only ever fails — the
  // single call it makes is the automatic background refetch triggered by
  // mounting a stale query, which is exactly the scenario under test.
  queryClient.setQueryData(productKeys.list(), fixtures);
  const alwaysFailingApi: CatalogueApi = {
    getProducts: () => Promise.reject(new Error('network blip')),
    getProduct: () => Promise.reject(new Error('network blip')),
  };

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <TamaguiProvider config={config} defaultTheme="light">
        <QueryClientProvider client={queryClient}>
          <ApiProvider api={alwaysFailingApi}>{children}</ApiProvider>
        </QueryClientProvider>
      </TamaguiProvider>
    );
  }

  await render(<Catalogue />, { wrapper: Wrapper });

  expect(screen.getByLabelText(fixtures[0]!.brand, { exact: false })).toBeOnTheScreen();

  await waitFor(() => {
    expect(queryClient.getQueryState(productKeys.list())?.status).toBe('error');
  });

  expect(screen.getByLabelText(fixtures[0]!.brand, { exact: false })).toBeOnTheScreen();
  expect(screen.queryByText('Something went wrong.')).not.toBeOnTheScreen();
});

test('category chips wrap instead of overflowing at large Dynamic Type sizes', async () => {
  await renderCatalogue();

  await waitFor(() => {
    expect(screen.getByLabelText(fixtures[0]!.brand, { exact: false })).toBeOnTheScreen();
  });

  const chipRow = screen.getByRole('button', { name: 'All' }).parent;
  expect(chipRow?.props.style).toMatchObject({ flexWrap: 'wrap' });
});

test('the wordmark/wishlist header row wraps instead of clipping the wishlist control at large Dynamic Type sizes', async () => {
  await renderCatalogue();

  await waitFor(() => {
    expect(screen.getByLabelText(fixtures[0]!.brand, { exact: false })).toBeOnTheScreen();
  });

  // Link's `asChild` forwards its own `role="link"` onto the Pressable
  // alongside the `accessibilityRole="button"` set explicitly below — RNTL
  // resolves the element's role from that `role` prop, not
  // `accessibilityRole`, when both are present. `items?` (not `items`)
  // because the exact wording is covered separately below — this test only
  // cares about wrap behavior.
  const wishlistControl = screen.getByRole('link', { name: /^Wishlist, \d+ items?$/ });
  expect(wishlistControl.parent?.props.style).toMatchObject({ flexWrap: 'wrap' });
});

test('the catalogue wishlist control has a 48×48 minimum touch target', async () => {
  await renderCatalogue();

  await waitFor(() => {
    expect(screen.getByLabelText(fixtures[0]!.brand, { exact: false })).toBeOnTheScreen();
  });

  const wishlistControl = screen.getByRole('link', { name: /^Wishlist, \d+ items?$/ });
  expect(wishlistControl.props.style).toMatchObject({
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
  });
});

test.each([
  [0, 'Wishlist, 0 items'],
  [1, 'Wishlist, 1 item'],
  [2, 'Wishlist, 2 items'],
])('the wishlist count label is grammatically correct for %i item(s)', async (count, label) => {
  useWishlistStore.setState({ ids: fixtures.slice(0, count).map((product) => product.id) });
  const { unmount } = await renderCatalogue();

  await waitFor(() => {
    expect(screen.getByRole('link', { name: label })).toBeOnTheScreen();
  });
  await unmount();
});
