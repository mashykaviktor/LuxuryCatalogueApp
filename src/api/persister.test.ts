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
  // No .mockRestore() here, deliberately: the mocked @react-native-async-
  // storage/async-storage module's setItem is already a jest.fn(), so
  // spyOn doesn't wrap a "real" original to restore to — calling
  // mockRestore() on it wipes its implementation entirely (confirmed by
  // reproducing: every setItem call in every later test in this file
  // silently became a no-op). mockRejectedValueOnce is self-limiting — it
  // only intercepts this one call, then falls through to the real
  // implementation on its own, so no cleanup is needed at all.
  jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disk full'));

  await expect(
    queryPersister.persistClient({ timestamp: Date.now(), buster: '', clientState: { queries: [], mutations: [] } }),
  ).resolves.toBeUndefined();
});

test('a cache persisted under the old (pre-photography) buster is discarded, not hydrated, on restore', async () => {
  // Simulates a real device that already has a persisted query cache from
  // before images switched from Picsum URLs to local asset angle keys.
  await queryPersister.persistClient({
    timestamp: Date.now(),
    buster: '',
    clientState: {
      queries: [
        {
          queryKey: ['products'],
          queryHash: '["products"]',
          state: {
            data: [{ images: ['https://picsum.photos/seed/stale/800/1000'] }],
            dataUpdateCount: 1,
            dataUpdatedAt: Date.now(),
            error: null,
            errorUpdateCount: 0,
            errorUpdatedAt: 0,
            fetchFailureCount: 0,
            fetchFailureReason: null,
            fetchMeta: null,
            isInvalidated: false,
            status: 'success' as const,
            fetchStatus: 'idle' as const,
          },
          dehydratedAt: Date.now(),
        },
      ],
      mutations: [],
    },
  });

  const queryClient = new QueryClient();
  await persistQueryClientRestore({ queryClient, persister: queryPersister, buster: 'photography-v1' });

  expect(queryClient.getQueryData(['products'])).toBeUndefined();
  expect(await AsyncStorage.getItem('query-cache')).toBeNull();
});

test('a buster-mismatch restore never touches the wishlist store\'s own AsyncStorage key', async () => {
  await AsyncStorage.setItem('wishlist', JSON.stringify({ state: { ids: ['some-id'] }, version: 0 }));
  await queryPersister.persistClient({
    timestamp: Date.now(),
    buster: '',
    clientState: { queries: [], mutations: [] },
  });

  const queryClient = new QueryClient();
  await persistQueryClientRestore({ queryClient, persister: queryPersister, buster: 'photography-v1' });

  const wishlist = JSON.parse((await AsyncStorage.getItem('wishlist'))!);
  expect(wishlist.state.ids).toEqual(['some-id']);
});
