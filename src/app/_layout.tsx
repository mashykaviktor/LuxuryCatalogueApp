import { TamaguiProvider } from '@tamagui/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { useColorScheme } from 'react-native';

import { ApiProvider } from '@/api/queries';
import { config } from '@/theme/tamagui.config';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [queryClient] = useState(() => new QueryClient());

  return (
    <TamaguiProvider config={config} defaultTheme={colorScheme === 'dark' ? 'dark' : 'light'}>
      <QueryClientProvider client={queryClient}>
        <ApiProvider>
          <Stack />
        </ApiProvider>
      </QueryClientProvider>
    </TamaguiProvider>
  );
}
