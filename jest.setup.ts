jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// useSafeAreaInsets() throws without a real SafeAreaProvider ancestor — the
// real provider measures actual device insets natively, which doesn't exist
// in Jest. This mock falls back to all-zero insets instead.
jest.mock(
  'react-native-safe-area-context',
  // The mock ships as an ESM default export (compiled to `exports.default`),
  // but `jest.mock`'s factory return value becomes the module's exports
  // object as-is — named imports like `{ useSafeAreaInsets }` need it
  // unwrapped, or they resolve to undefined.
  () => require('react-native-safe-area-context/jest/mock').default,
);
