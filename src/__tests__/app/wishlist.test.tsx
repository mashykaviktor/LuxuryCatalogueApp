import { TamaguiProvider } from '@tamagui/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';



import { ApiProvider, productKeys } from '@/api/queries';
import { createCatalogueApi, type CatalogueApi } from '@/api/client';
import { fixtures } from '@/api/fixtures';
import { config } from '@/theme/tamagui.config';
import { useWishlistStore } from '@/store/wishlist';

import Wishlist from '@/app/wishlist';

jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
}));

// This screen's own tests don't exercise the swipe-to-remove gesture (no
// real native gesture simulation in Jest); they only cover the always-
// visible ✕ button. react-native-gesture-handler's real module still has a
// load-time side effect that calls into react-native-worklets'
// deliberately-throwing web stub just from being imported — same issue
// worked around in product/[id].test.tsx and ImageCarousel/index.test.tsx.
jest.mock('react-native-gesture-handler', () => {
  const { Pressable, View } = jest.requireActual('react-native');
  return {
    GestureHandlerRootView: View,
    GestureDetector: ({ children }: { children: ReactNode }) => children,
    // WishlistRow's nav control: RN's own Pressable is a faithful stand-in
    // here since these tests don't exercise real native gesture arbitration
    // (see the comment above) — only the on-device Maestro suite does.
    LegacyPressable: Pressable,
  };
});

jest.mock('react-native-gesture-handler/ReanimatedSwipeable', () => {
  const { View } = jest.requireActual('react-native');
  return {
    __esModule: true,
    default: ({ children }: { children: ReactNode }) => <View>{children}</View>,
  };
});

async function renderWishlist({ seedListCache = true, products = fixtures }: {
  seedListCache?: boolean;
  products?: unknown;
} = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  if (seedListCache) {
    queryClient.setQueryData(productKeys.list(), fixtures);
  }
  const api = createCatalogueApi({ latencyMs: 0, products });

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <TamaguiProvider config={config} defaultTheme="light">
          <QueryClientProvider client={queryClient}>
            <ApiProvider api={api}>{children}</ApiProvider>
          </QueryClientProvider>
        </TamaguiProvider>
      </GestureHandlerRootView>
    );
  }

  return render(<Wishlist />, { wrapper: Wrapper });
}

beforeEach(() => {
  useWishlistStore.setState({ ids: [] });
  jest.clearAllMocks();
});

test('has an accessible back control, matching the product-detail pattern', async () => {
  const { unmount } = await renderWishlist();

  expect(screen.getByRole('button', { name: 'Back' })).toBeOnTheScreen();
  await unmount();
});

test('shows the empty state when nothing is wishlisted', async () => {
  const { unmount } = await renderWishlist();

  expect(screen.getByText('Your wishlist is empty')).toBeOnTheScreen();
  await unmount();
});

test("lists wishlisted products in the store's order", async () => {
  const [first, second] = [fixtures[1]!, fixtures[0]!];
  useWishlistStore.setState({ ids: [first.id, second.id] });
  const { unmount } = await renderWishlist();

  await waitFor(() => expect(screen.getByText(first.name)).toBeOnTheScreen());

  const nameNodes = screen.getAllByText(new RegExp(`^(${first.name}|${second.name})$`));
  expect(nameNodes.map((node) => node.props.children)).toEqual([first.name, second.name]);

  await unmount();
});

test('shows an error state instead of a silent empty list when the fetch fails', async () => {
  useWishlistStore.setState({ ids: [fixtures[0]!.id] });
  const { unmount } = await renderWishlist({
    seedListCache: false,
    products: [{ not: 'a valid product' }],
  });

  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'Try again' })).toBeOnTheScreen();
  });
  expect(screen.queryByText('Your wishlist is empty')).not.toBeOnTheScreen();

  await unmount();
});

test('a failed background refetch keeps showing already-cached wishlist items, not a blocking error', async () => {
  useWishlistStore.setState({ ids: [fixtures[0]!.id] });

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  queryClient.setQueryData(productKeys.list(), fixtures);
  const alwaysFailingApi: CatalogueApi = {
    getProducts: () => Promise.reject(new Error('network blip')),
    getProduct: () => Promise.reject(new Error('network blip')),
  };

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <TamaguiProvider config={config} defaultTheme="light">
          <QueryClientProvider client={queryClient}>
            <ApiProvider api={alwaysFailingApi}>{children}</ApiProvider>
          </QueryClientProvider>
        </TamaguiProvider>
      </GestureHandlerRootView>
    );
  }

  await render(<Wishlist />, { wrapper: Wrapper });

  expect(screen.getByText(fixtures[0]!.name)).toBeOnTheScreen();

  await waitFor(() => {
    expect(queryClient.getQueryState(productKeys.list())?.status).toBe('error');
  });

  expect(screen.getByText(fixtures[0]!.name)).toBeOnTheScreen();
  expect(screen.queryByText('Something went wrong.')).not.toBeOnTheScreen();
});

test('renders a bundled local image, not a remote URI, for a populated wishlist row', async () => {
  useWishlistStore.setState({ ids: [fixtures[0]!.id] });
  const { unmount } = await renderWishlist();

  await waitFor(() => expect(screen.getByText(fixtures[0]!.name)).toBeOnTheScreen());

  // See product/[id].test.tsx for why this checks for the absence of a
  // `uri` field rather than a specific type — proves wiring, not that an
  // image actually decodes on a device.
  expect(screen.getByTestId('wishlist-row-image').props.source).not.toEqual(
    expect.objectContaining({ uri: expect.any(String) }),
  );

  await unmount();
});

test('removing an item updates both the list and the store, without navigating', async () => {
  useWishlistStore.setState({ ids: [fixtures[0]!.id] });
  const { unmount } = await renderWishlist();

  await waitFor(() => expect(screen.getByText(fixtures[0]!.name)).toBeOnTheScreen());

  await fireEvent.press(
    screen.getByRole('button', { name: `Remove ${fixtures[0]!.name} from wishlist` }),
  );

  expect(screen.queryByText(fixtures[0]!.name)).not.toBeOnTheScreen();
  expect(useWishlistStore.getState().ids).toEqual([]);
  expect(router.push).not.toHaveBeenCalled();
  await unmount();
});

test('tapping a wishlist row navigates to its product detail screen', async () => {
  const product = fixtures[0]!;
  useWishlistStore.setState({ ids: [product.id] });
  const { unmount } = await renderWishlist();

  await waitFor(() => expect(screen.getByText(product.name)).toBeOnTheScreen());

  await fireEvent.press(screen.getByRole('button', { name: new RegExp(`^${product.brand}`) }));

  expect(router.push).toHaveBeenCalledWith(`/product/${product.id}`);
  expect(useWishlistStore.getState().ids).toEqual([product.id]);
  await unmount();
});

test('the row content and the Remove control are independent sibling controls', async () => {
  const product = fixtures[0]!;
  useWishlistStore.setState({ ids: [product.id] });
  const { unmount } = await renderWishlist();

  await waitFor(() => expect(screen.getByText(product.name)).toBeOnTheScreen());

  const content = screen.getByRole('button', { name: new RegExp(`^${product.brand}`) });
  const removeButton = screen.getByRole('button', { name: `Remove ${product.name} from wishlist` });

  expect(content).not.toBe(removeButton);
  await unmount();
});

test('the row Remove control has a real 48×48 touch target, not just hitSlop', async () => {
  useWishlistStore.setState({ ids: [fixtures[0]!.id] });
  const { unmount } = await renderWishlist();

  await waitFor(() => expect(screen.getByText(fixtures[0]!.name)).toBeOnTheScreen());

  const removeButton = screen.getByRole('button', {
    name: `Remove ${fixtures[0]!.name} from wishlist`,
  });
  expect(removeButton.props.style).toMatchObject({ width: 48, height: 48 });
  expect(removeButton.props.hitSlop).toBeUndefined();

  await unmount();
});
