import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { ImageCarousel } from './index';

// There's no real native gesture simulation available in Jest (that's what
// snap.test.ts's pure-math tests are for). This file only exercises the
// accessibility wiring, which doesn't touch the pan gesture at all, but
// react-native-gesture-handler's real module still has a load-time side
// effect that calls into react-native-worklets' deliberately-throwing web
// stub just from being imported — same issue worked around in
// app/product/[id].test.tsx.
jest.mock('react-native-gesture-handler', () => {
  const { View } = jest.requireActual('react-native');
  return {
    GestureHandlerRootView: View,
    GestureDetector: ({ children }: { children: ReactNode }) => children,
    usePanGesture: () => ({}),
  };
});

// Plain numeric stand-ins for require()'d asset module ids — the accessible
// action tests below never inspect the images themselves, only the
// carousel's own accessibility wiring.
const images = [1, 2, 3];

test('the increment accessibility action advances the announced image', async () => {
  await render(<ImageCarousel images={images} label="Field Watch" />);

  const adjustable = screen.getByRole('adjustable', { name: 'Field Watch images' });
  expect(adjustable.props.accessibilityValue).toMatchObject({ now: 1, text: 'Image 1 of 3' });

  await fireEvent(adjustable, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });

  expect(screen.getByRole('adjustable', { name: 'Field Watch images' }).props.accessibilityValue).toMatchObject(
    { now: 2, text: 'Image 2 of 3' },
  );
});

test('the decrement accessibility action goes back, clamped at the first image', async () => {
  await render(<ImageCarousel images={images} label="Field Watch" />);

  const adjustable = screen.getByRole('adjustable', { name: 'Field Watch images' });
  await fireEvent(adjustable, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });

  expect(screen.getByRole('adjustable', { name: 'Field Watch images' }).props.accessibilityValue).toMatchObject(
    { now: 1, text: 'Image 1 of 3' },
  );
});

test('a layout-width change (e.g. a device rotation) keeps the current image and re-measures the track at the new width', async () => {
  await render(<ImageCarousel images={images} label="Field Watch" />);

  const adjustable = screen.getByRole('adjustable', { name: 'Field Watch images' });
  await fireEvent(adjustable, 'layout', { nativeEvent: { layout: { width: 300 } } });
  await fireEvent(adjustable, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });

  // Sanity check this test actually moved off the first image before the
  // resize, so the assertion below is about *preserving* the index, not
  // coincidentally matching its initial value.
  expect(screen.getByRole('adjustable', { name: 'Field Watch images' }).props.accessibilityValue).toMatchObject(
    { now: 2, text: 'Image 2 of 3' },
  );

  await fireEvent(adjustable, 'layout', { nativeEvent: { layout: { width: 400 } } });

  expect(screen.getByRole('adjustable', { name: 'Field Watch images' }).props.accessibilityValue).toMatchObject(
    { now: 2, text: 'Image 2 of 3' },
  );
  for (const image of screen.getAllByTestId('carousel-image')) {
    expect(image.props.style).toMatchObject({ width: 400 });
  }
});
