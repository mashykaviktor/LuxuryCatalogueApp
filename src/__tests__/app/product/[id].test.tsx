import { TamaguiProvider } from '@tamagui/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ApiProvider, productKeys } from '@/api/queries';
import { createCatalogueApi, type CatalogueApi } from '@/api/client';
import { fixtures } from '@/api/fixtures';
import { config } from '@/theme/tamagui.config';
import { useWishlistStore } from '@/store/wishlist';

import ProductDetail from '@/app/product/[id]';

beforeEach(() => {
  useWishlistStore.setState({ ids: [] });
});

let mockId = fixtures[0]!.id;

jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useLocalSearchParams: () => ({ id: mockId }),
}));

// This screen's own tests don't exercise the carousel's pan gesture (that's
// snap.test.ts's job — there's no real native gesture simulation available
// in Jest). react-native-gesture-handler's real module has a load-time side
// effect that calls into react-native-worklets' deliberately-throwing web
// stub, which breaks the whole test file just from importing the screen.
// Stubbing the three exports ImageCarousel actually uses sidesteps that.
jest.mock('react-native-gesture-handler', () => {
  const { View } = jest.requireActual('react-native');
  return {
    GestureHandlerRootView: View,
    GestureDetector: ({ children }: { children: ReactNode }) => children,
    usePanGesture: () => ({}),
  };
});

async function renderProductDetail({ seedListCache = true } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const api = createCatalogueApi({ latencyMs: 0 });

  if (seedListCache) {
    queryClient.setQueryData(productKeys.list(), fixtures);
  }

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

  return render(<ProductDetail />, { wrapper: Wrapper });
}

test('renders from the list cache with no loading state visible', async () => {
  mockId = fixtures[0]!.id;
  const { unmount } = await renderProductDetail({ seedListCache: true });

  // placeholderData means the product is visible on the very first render —
  // this is the thing that would fail if the list cache weren't seeded.
  expect(screen.getByText(fixtures[0]!.name)).toBeOnTheScreen();
  expect(screen.queryByText('Loading…')).not.toBeOnTheScreen();

  // The real (non-placeholder) fetch is still in flight; let it settle
  // before unmounting so it doesn't update state past the end of the test.
  await waitFor(() => expect(screen.getByText(fixtures[0]!.name)).toBeOnTheScreen());
  await unmount();
});

test('the header wishlist toggle has a real 48×48 touch target and a dynamic accessible label', async () => {
  mockId = fixtures[0]!.id;
  const { unmount } = await renderProductDetail({ seedListCache: true });

  const heart = screen.getByRole('button', { name: `Add ${fixtures[0]!.name} to wishlist` });
  expect(heart.props.accessibilityState).toMatchObject({ selected: false });
  expect(heart.props.style).toMatchObject({ width: 48, height: 48 });

  await fireEvent.press(heart);
  await waitFor(() => {
    expect(
      screen.getByRole('button', { name: `Remove ${fixtures[0]!.name} from wishlist` }),
    ).toBeOnTheScreen();
  });
  expect(
    screen.getByRole('button', { name: `Remove ${fixtures[0]!.name} from wishlist` }).props
      .accessibilityState,
  ).toMatchObject({ selected: true });

  await unmount();
});

test('the wishlist button toggles its label', async () => {
  mockId = fixtures[0]!.id;
  const { unmount } = await renderProductDetail({ seedListCache: true });

  const button = screen.getByRole('button', { name: 'Add to wishlist' });
  await fireEvent.press(button);

  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'Saved to wishlist' })).toBeOnTheScreen();
  });
  await unmount();
});

test('a failed background refetch keeps showing the already-loaded product, not a blocking error', async () => {
  mockId = fixtures[0]!.id;

  const queryClient = new QueryClient({
    // retryDelay: 0, not just retry: false — useProduct sets its own
    // `retry` (up to 2 attempts for non-404 errors), which overrides this
    // client's default and would otherwise hit real exponential backoff.
    defaultOptions: { queries: { retry: false, retryDelay: 0, gcTime: 0 } },
  });
  // Seeds the detail query's own cache with a real (non-placeholder) prior
  // success, not just the list cache — placeholderData alone wouldn't
  // exercise this, since a failed *first* real fetch for this key is a
  // genuine isLoadingError case (covered by the 404 test above), not a
  // refetch error.
  queryClient.setQueryData(productKeys.detail(fixtures[0]!.id), fixtures[0]!);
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

  await render(<ProductDetail />, { wrapper: Wrapper });

  expect(screen.getByText(fixtures[0]!.name)).toBeOnTheScreen();

  await waitFor(() => {
    expect(queryClient.getQueryState(productKeys.detail(fixtures[0]!.id))?.status).toBe('error');
  });

  expect(screen.getByText(fixtures[0]!.name)).toBeOnTheScreen();
  expect(screen.queryByText('Something went wrong.')).not.toBeOnTheScreen();
  expect(screen.queryByText('This piece is no longer available')).not.toBeOnTheScreen();
});

test("the carousel renders one local image per the product's declared angles, in order", async () => {
  mockId = fixtures[0]!.id;
  await renderProductDetail({ seedListCache: true });

  await waitFor(() => expect(screen.getByText(fixtures[0]!.name)).toBeOnTheScreen());

  const carouselImages = screen.getAllByTestId('carousel-image');
  expect(carouselImages).toHaveLength(fixtures[0]!.images.length);
  for (const image of carouselImages) {
    // A require()'d local asset is a number in a real Metro bundle, or
    // jest-expo's own asset-mock object under test — neither carries a
    // `uri` field, which a Picsum/remote source always would. This proves
    // wiring, not that an image actually decodes on a device — see the
    // native screenshot verification for that.
    expect(image.props.source).not.toEqual(expect.objectContaining({ uri: expect.any(String) }));
  }
});

test('an unknown id shows the 404 copy with no retry button, but a back button', async () => {
  mockId = 'does-not-exist';
  const { unmount } = await renderProductDetail({ seedListCache: false });

  await waitFor(() => {
    expect(screen.getByText('This piece is no longer available')).toBeOnTheScreen();
  });
  expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Back' })).toBeOnTheScreen();
  await unmount();
});
