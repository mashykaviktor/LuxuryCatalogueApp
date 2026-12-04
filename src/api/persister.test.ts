import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient } from '@tanstack/react-query';
import { persistQueryClientRestore } from '@tanstack/react-query-persist-client';

import { queryPersister } from './persister';

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('persistClient writes under its own key, separate from the wishlist store', async () => {
  await queryPersister.persistClient({
    timestamp: Date.now(),
    buster: '',
    clientState: { queries: [], mutations: [] },
  });

  expect(await AsyncStorage.getItem('query-cache')).not.toBeNull();
  expect(await AsyncStorage.getItem('wishlist')).toBeNull();
});

test('restoreClient returns exactly what persistClient wrote', async () => {
  const persisted = {
    timestamp: Date.now(),
    buster: '',
    clientState: {
      queries: [
        {
          queryKey: ['products'],
          queryHash: '["products"]',
          state: {
            data: undefined,
            dataUpdateCount: 0,
            dataUpdatedAt: 0,
            error: null,
            errorUpdateCount: 0,
            errorUpdatedAt: 0,
            fetchFailureCount: 0,
            fetchFailureReason: null,
            fetchMeta: null,
            isInvalidated: false,
            status: 'pending' as const,
            fetchStatus: 'idle' as const,
          },
          dehydratedAt: Date.now(),
        },
      ],
      mutations: [],
    },
  };

  await queryPersister.persistClient(persisted);
  const restored = await queryPersister.restoreClient();

  expect(restored).toEqual(persisted);
});

test('restoreClient returns undefined when nothing has been persisted yet', async () => {
  await expect(queryPersister.restoreClient()).resolves.toBeUndefined();
});

test('persistQueryClientRestore discards and rejects on corrupt persisted data, self-healing the next restore', async () => {
  // Not valid JSON — simulates on-disk corruption rather than a type the
  // app would ever write itself.
  await AsyncStorage.setItem('query-cache', 'not json');
  const queryClient = new QueryClient();

  // persistQueryClientRestore (used directly by PersistQueryClientProvider)
  // is documented to clear the bad entry and rethrow; the provider's own
  // `.catch()` is what turns this into a silent, non-crashing fallback to
  // an empty cache — confirmed by reading its installed source, not assumed.
  await expect(persistQueryClientRestore({ queryClient, persister: queryPersister })).rejects.toThrow();

  expect(await AsyncStorage.getItem('query-cache')).toBeNull();
  await expect(queryPersister.restoreClient()).resolves.toBeUndefined();
});

test('persistClient does not throw when the underlying storage write fails', async () => {
  const setItemSpy = jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disk full'));

  await expect(
    queryPersister.persistClient({ timestamp: Date.now(), buster: '', clientState: { queries: [], mutations: [] } }),
  ).resolves.toBeUndefined();

  setItemSpy.mockRestore();
});
