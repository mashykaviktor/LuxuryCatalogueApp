import { TamaguiProvider, Text, View } from '@tamagui/core';
import { render, screen } from '@testing-library/react-native';

import { config } from './tamagui.config';

test('TamaguiProvider renders themed content without throwing', async () => {
  await render(
    <TamaguiProvider config={config} defaultTheme="light">
      <View backgroundColor="background">
        <Text color="color">Hello</Text>
      </View>
    </TamaguiProvider>,
  );

  expect(screen.getByText('Hello')).toBeOnTheScreen();
});
