import AsyncStorage from '@react-native-async-storage/async-storage';
import { waitFor } from '@testing-library/react-native';

import { useWishlistStore } from './wishlist';

beforeEach(async () => {
  await AsyncStorage.clear();
  useWishlistStore.setState({ ids: [] });
});

test('toggle adds then removes an id', () => {
  const { toggle } = useWishlistStore.getState();

  toggle('a');
  expect(useWishlistStore.getState().ids).toEqual(['a']);

  toggle('a');
  expect(useWishlistStore.getState().ids).toEqual([]);
});

test('newly added ids are placed first', () => {
  const { add } = useWishlistStore.getState();

  add('a');
  add('b');

  expect(useWishlistStore.getState().ids).toEqual(['b', 'a']);
});

test('adding an id already on the list is a no-op', () => {
  const { add } = useWishlistStore.getState();

  add('a');
  add('b');
  add('a');

  expect(useWishlistStore.getState().ids).toEqual(['b', 'a']);
});

test('persists only { ids }, not the store actions', async () => {
  useWishlistStore.getState().add('a');

  await waitFor(async () => {
    expect(await AsyncStorage.getItem('wishlist')).not.toBeNull();
  });

  const raw = await AsyncStorage.getItem('wishlist');
  const stored = JSON.parse(raw!);

  expect(Object.keys(stored.state)).toEqual(['ids']);
  expect(stored.state.ids).toEqual(['a']);
});
