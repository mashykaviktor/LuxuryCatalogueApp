import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { createCatalogueApi } from './client';
import { fixtures } from './fixtures';
import { ApiProvider, useProducts } from './queries';

function createWrapper() {
  const queryClient = new QueryClient({
    // gcTime schedules a cleanup timer that otherwise outlives the test and
    // is what was forcing Jest to kill the worker process.
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const api = createCatalogueApi({ latencyMs: 0 });

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ApiProvider api={api}>{children}</ApiProvider>
      </QueryClientProvider>
    );
  };
}

test('useProducts resolves with the fixtures', async () => {
  const { result, unmount } = await renderHook(() => useProducts(), { wrapper: createWrapper() });

  await waitFor(() => expect(result.current.isSuccess).toBe(true));

  expect(result.current.data).toHaveLength(fixtures.length);

  // Leaves QueryClient's internal subscriptions/timers running past the
  // test otherwise, which is what was forcing Jest to kill the worker.
  await unmount();
});
