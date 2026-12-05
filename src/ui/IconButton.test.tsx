import { TamaguiProvider } from '@tamagui/core';
import { fireEvent, isInaccessible, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Platform, Text } from 'react-native';

import { MIN_TOUCH_TARGET, config } from '@/theme/tamagui.config';

import { IconButton } from './IconButton';

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <TamaguiProvider config={config} defaultTheme="light">
      {children}
    </TamaguiProvider>
  );
}

test('exposes an accessible button role and the supplied label', async () => {
  await render(
    <IconButton onPress={jest.fn()} accessibilityLabel="Back">
      <Text>‹</Text>
    </IconButton>,
    { wrapper: Wrapper },
  );

  expect(screen.getByRole('button', { name: 'Back' })).toBeOnTheScreen();
});

test('calls onPress when enabled', async () => {
  const onPress = jest.fn();
  await render(
    <IconButton onPress={onPress} accessibilityLabel="Back">
      <Text>‹</Text>
    </IconButton>,
    { wrapper: Wrapper },
  );

  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));

  expect(onPress).toHaveBeenCalledTimes(1);
});

test('a disabled button does not call onPress when pressed', async () => {
  const onPress = jest.fn();
  await render(
    <IconButton onPress={onPress} accessibilityLabel="Back" disabled>
      <Text>‹</Text>
    </IconButton>,
    { wrapper: Wrapper },
  );

  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));

  expect(onPress).not.toHaveBeenCalled();
});

test('a disabled button exposes accessibilityState.disabled', async () => {
  await render(
    <IconButton onPress={jest.fn()} accessibilityLabel="Back" disabled>
      <Text>‹</Text>
    </IconButton>,
    { wrapper: Wrapper },
  );

  expect(screen.getByRole('button', { name: 'Back' }).props.accessibilityState).toMatchObject({
    disabled: true,
  });
});

test('propagates an explicit selected state via accessibilityState, alongside disabled', async () => {
  await render(
    <IconButton onPress={jest.fn()} accessibilityLabel="Add to wishlist" accessibilityState={{ selected: true }}>
      <Text>♥</Text>
    </IconButton>,
    { wrapper: Wrapper },
  );

  expect(screen.getByRole('button', { name: 'Add to wishlist' }).props.accessibilityState).toMatchObject({
    selected: true,
    disabled: false,
  });
});

test('the icon child is excluded from the accessibility tree — only the button itself is announced', async () => {
  await render(
    <IconButton onPress={jest.fn()} accessibilityLabel="Back">
      <Text>‹</Text>
    </IconButton>,
    { wrapper: Wrapper },
  );

  expect(isInaccessible(screen.getByText('‹', { includeHiddenElements: true }))).toBe(true);
});

test('configures an Android ripple sized to the real touch target, not a hardcoded radius', async () => {
  // Pressable only translates android_ripple into a native prop
  // (nativeBackgroundAndroid) when Platform.OS is actually 'android' —
  // this is a configuration check, not proof of how the ripple paints,
  // which needs a real device (tracked as a native-verification gap).
  const originalPlatform = Platform.OS;
  Platform.OS = 'android';
  try {
    await render(
      <IconButton onPress={jest.fn()} accessibilityLabel="Back">
        <Text>‹</Text>
      </IconButton>,
      { wrapper: Wrapper },
    );

    const button = screen.getByRole('button', { name: 'Back' });
    expect(button.props.nativeBackgroundAndroid).toMatchObject({
      type: 'RippleAndroid',
      rippleRadius: MIN_TOUCH_TARGET / 2,
    });
    expect(button.props.nativeBackgroundAndroid.color).not.toBeNull();
  } finally {
    Platform.OS = originalPlatform;
  }
});
