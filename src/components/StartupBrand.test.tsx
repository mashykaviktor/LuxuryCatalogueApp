import { TamaguiProvider } from '@tamagui/core';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { config } from '@/theme/tamagui.config';

import { StartupBrand, resetStartupBrandForTests } from './StartupBrand';

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(() => Promise.resolve(true)),
  hideAsync: jest.fn(() => Promise.resolve(true)),
}));

const mockUseReducedMotion = jest.fn(() => false);
jest.mock('react-native-reanimated', () => ({
  // jest.requireActual's plain object loses the non-enumerable `__esModule`
  // marker on spread, which breaks `import Animated from ...`'s default-
  // export interop (it falls back to the whole merged namespace) — restoring
  // it explicitly is what keeps Animated.View etc. working under this mock.
  __esModule: true,
  ...jest.requireActual('react-native-reanimated'),
  useReducedMotion: () => mockUseReducedMotion(),
}));

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <TamaguiProvider config={config} defaultTheme="light">
      {children}
    </TamaguiProvider>
  );
}

function fireReadyLayout() {
  // The overlay is deliberately hidden from the accessibility tree (see the
  // dedicated test below), which also excludes it from default RNTL queries
  // — includeHiddenElements is what makes it findable here regardless.
  fireEvent(screen.getByTestId('startup-brand', { includeHiddenElements: true }), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 844 } },
  });
}

beforeEach(() => {
  mockUseReducedMotion.mockReturnValue(false);
  resetStartupBrandForTests();
  jest.requireMock('expo-splash-screen').hideAsync.mockClear();
});

test('renders the wordmark on first mount and calls hideAsync once its own layout fires', async () => {
  const SplashScreen = jest.requireMock('expo-splash-screen');

  await render(<StartupBrand />, { wrapper: Wrapper });

  expect(screen.getByText('MAISON', { includeHiddenElements: true })).toBeOnTheScreen();
  expect(SplashScreen.hideAsync).not.toHaveBeenCalled();

  fireReadyLayout();

  expect(SplashScreen.hideAsync).toHaveBeenCalledTimes(1);
});

test('a second mount in the same process renders nothing — the presentation does not replay', async () => {
  await render(<StartupBrand />, { wrapper: Wrapper });
  fireReadyLayout();

  await waitFor(() => expect(screen.queryByTestId('startup-brand')).toBeNull());

  // Deliberately not calling resetStartupBrandForTests() here — this render
  // simulates a remount (e.g. of the root layout around it) within the same
  // process, which the module-level guard (not a per-instance ref) must
  // still catch.
  await render(<StartupBrand />, { wrapper: Wrapper });

  expect(screen.queryByText('MAISON')).toBeNull();
});

test('reduced motion skips the decorative transition and reveals the app immediately after readiness', async () => {
  mockUseReducedMotion.mockReturnValue(true);

  await render(<StartupBrand />, { wrapper: Wrapper });
  fireReadyLayout();

  await waitFor(() => expect(screen.queryByTestId('startup-brand')).toBeNull());
});

test('the overlay is excluded from the accessibility tree and never intercepts touches', async () => {
  await render(<StartupBrand />, { wrapper: Wrapper });

  const overlay = screen.getByTestId('startup-brand', { includeHiddenElements: true });
  expect(overlay.props.pointerEvents).toBe('none');
  expect(overlay.props.accessibilityElementsHidden).toBe(true);
  expect(overlay.props.importantForAccessibility).toBe('no-hide-descendants');
});

test('a rejected hideAsync does not throw or leave the overlay stuck', async () => {
  const SplashScreen = jest.requireMock('expo-splash-screen');
  // Reject lazily, only once hideAsync() is actually called — a
  // pre-constructed rejected Promise sitting around unconsumed would trip
  // Jest's unhandled-rejection detection before the component ever gets to
  // attach its own .catch().
  SplashScreen.hideAsync.mockImplementationOnce(() => Promise.reject(new Error('already hidden')));

  await render(<StartupBrand />, { wrapper: Wrapper });

  await act(async () => {
    fireReadyLayout();
  });

  await waitFor(() => expect(screen.queryByTestId('startup-brand')).toBeNull());
});
