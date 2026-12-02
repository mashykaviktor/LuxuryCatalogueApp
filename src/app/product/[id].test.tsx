import { TamaguiProvider } from '@tamagui/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { ApiProvider, productKeys } from '@/api/queries';
import { createCatalogueApi } from '@/api/client';
import { fixtures } from '@/api/fixtures';
import { config } from '@/theme/tamagui.config';

import ProductDetail from './[id]';

let mockId = fixtures[0]!.id;

jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useLocalSearchParams: () => ({ id: mockId }),
}));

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
      <TamaguiProvider config={config} defaultTheme="light">
        <QueryClientProvider client={queryClient}>
          <ApiProvider api={api}>{children}</ApiProvider>
        </QueryClientProvider>
      </TamaguiProvider>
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

test('an unknown id shows the 404 copy with no retry button', async () => {
  mockId = 'does-not-exist';
  const { unmount } = await renderProductDetail({ seedListCache: false });

  await waitFor(() => {
    expect(screen.getByText('This piece is no longer available')).toBeOnTheScreen();
  });
  expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeOnTheScreen();
  await unmount();
});
