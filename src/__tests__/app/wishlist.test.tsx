import { TamaguiProvider } from '@tamagui/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { ApiProvider, productKeys } from '@/api/queries';
import { createCatalogueApi } from '@/api/client';
import { fixtures } from '@/api/fixtures';
import { config } from '@/theme/tamagui.config';
import { useWishlistStore } from '@/store/wishlist';

import Wishlist from '@/app/wishlist';

async function renderWishlist() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  queryClient.setQueryData(productKeys.list(), fixtures);
  const api = createCatalogueApi({ latencyMs: 0 });

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <TamaguiProvider config={config} defaultTheme="light">
        <QueryClientProvider client={queryClient}>
          <ApiProvider api={api}>{children}</ApiProvider>
        </QueryClientProvider>
      </TamaguiProvider>
    );
  }

  return render(<Wishlist />, { wrapper: Wrapper });
}

beforeEach(() => {
  useWishlistStore.setState({ ids: [] });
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

test('removing an item updates both the list and the store', async () => {
  useWishlistStore.setState({ ids: [fixtures[0]!.id] });
  const { unmount } = await renderWishlist();

  await waitFor(() => expect(screen.getByText(fixtures[0]!.name)).toBeOnTheScreen());

  await fireEvent.press(
    screen.getByRole('button', { name: `Remove ${fixtures[0]!.name} from wishlist` }),
  );

  expect(screen.queryByText(fixtures[0]!.name)).not.toBeOnTheScreen();
  expect(useWishlistStore.getState().ids).toEqual([]);
  await unmount();
});
