import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';

// AsyncStorage's getItem/setItem/removeItem already match the Persister's
// expected storage shape directly — no adapter needed (MMKV's synchronous
// API previously needed one). Explicit `key` keeps this separate from the
// wishlist store's own AsyncStorage key ('wishlist').
export const queryPersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'query-cache',
});
