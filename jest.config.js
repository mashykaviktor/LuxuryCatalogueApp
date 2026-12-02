/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  // `jest.mock` needs to run as a call, not just export the mock object —
  // the package's own mock file only does the latter.
  setupFiles: ['<rootDir>/jest.setup.ts'],
  // Redirects reanimated/worklets' own imports away from their .native.ts
  // files (which call into a real native module that doesn't exist under
  // Jest) to their web/JS fallback implementations.
  resolver: 'react-native-reanimated/jest/resolver.js',
  transform: {
    // Tamagui ships its runtime as .mjs; jest-expo's default transform only
    // matches `\.[jt]sx?$`, so .mjs would otherwise reach Jest untransformed
    // and fail on the `export` keyword. Adding this key merges into the
    // preset's own transform map — redeclaring `\.[jt]sx?$` here would
    // overwrite jest-expo's TS-aware babel options with a bare string.
    //
    // A bare 'babel-jest' string (no options) resolves no preset here since
    // there's no babel.config.js at the project root, so the ESM syntax
    // would pass through untouched. Passing babel-preset-expo explicitly
    // (the same fallback jest-expo's own transform uses internally) is what
    // actually converts the import/export syntax to CommonJS.
    '\\.mjs$': ['babel-jest', { presets: [require.resolve('expo/internal/babel-preset')] }],
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|@sentry/react-native|native-base|standard-navigation|tamagui|@tamagui/.*))',
    '/node_modules/react-native-reanimated/plugin/',
    '/node_modules/@react-native/babel-preset/',
  ],
};
