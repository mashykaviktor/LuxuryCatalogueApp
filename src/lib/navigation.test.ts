import { router } from 'expo-router';

import { navigateBack } from './navigation';

jest.mock('expo-router', () => ({
  router: {
    canGoBack: jest.fn(),
    back: jest.fn(),
    replace: jest.fn(),
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
});

test('goes back when there is navigation history to go back to', () => {
  (router.canGoBack as jest.Mock).mockReturnValue(true);

  navigateBack();

  expect(router.back).toHaveBeenCalledTimes(1);
  expect(router.replace).not.toHaveBeenCalled();
});

test('replaces with the catalogue when opened with no navigation history (e.g. a deep link)', () => {
  (router.canGoBack as jest.Mock).mockReturnValue(false);

  navigateBack();

  expect(router.replace).toHaveBeenCalledWith('/');
  expect(router.back).not.toHaveBeenCalled();
});
