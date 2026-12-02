import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { createCatalogueApi } from './client';
import { fixtures } from './fixtures';
import { ApiProvider, productKeys, useProduct, useProducts } from './queries';

function createTestContext() {
  const queryClient = new QueryClient({
    // gcTime schedules a cleanup timer that otherwise outlives the test and
    // is what was forcing Jest to kill the worker process.
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const api = createCatalogueApi({ latencyMs: 0 });

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ApiProvider api={api}>{children}</ApiProvider>
      </QueryClientProvider>
    );
  }

  return { queryClient, Wrapper };
}

test('useProducts resolves with the fixtures', async () => {
  const { Wrapper } = createTestContext();
  const { result, unmount } = await renderHook(() => useProducts(), { wrapper: Wrapper });

  await waitFor(() => expect(result.current.isSuccess).toBe(true));

  expect(result.current.data).toHaveLength(fixtures.length);

  // Leaves QueryClient's internal subscriptions/timers running past the
  // test otherwise, which is what was forcing Jest to kill the worker.
  await unmount();
});

test('useProduct does not crash when a different product is already cached as a detail query', async () => {
  const { queryClient, Wrapper } = createTestContext();
  const [productA, productB] = fixtures;

  // Seeds exactly the state that previously crashed: a cached *detail*
  // query (single Product, not an array) that also matches
  // productKeys.all's prefix. Before the fix, useProduct(B)'s
  // placeholderData iterated every query matching that broader prefix and
  // called .find() on this one, which isn't an array.
  queryClient.setQueryData(productKeys.detail(productA!.id), productA);

  const { result, unmount } = await renderHook(() => useProduct(productB!.id), {
    wrapper: Wrapper,
  });

  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data?.id).toBe(productB!.id);

  await unmount();
});

test('useProduct still seeds placeholderData from a cached list', async () => {
  const { queryClient, Wrapper } = createTestContext();
  const target = fixtures[0]!;
  queryClient.setQueryData(productKeys.list(), fixtures);

  const { result, unmount } = await renderHook(() => useProduct(target.id), { wrapper: Wrapper });

  // Available on the very first render, before the real fetch resolves —
  // that's what placeholderData means.
  expect(result.current.data?.id).toBe(target.id);

  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  await unmount();
});
