import { TamaguiProvider } from '@tamagui/core';
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ApiProvider } from '@/api/queries';
import { queryPersister } from '@/api/persister';
import { config } from '@/theme/tamagui.config';

const TWENTY_FOUR_HOURS = 1000 * 60 * 60 * 24;

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [queryClient] = useState(
    () =>
      new QueryClient({
        // Matches persistQueryClientRestore's own 24h default maxAge — a
        // shorter gcTime would evict queries from the in-memory cache (and
        // then persist that smaller cache) before the persisted snapshot
        // itself would have expired.
        defaultOptions: { queries: { gcTime: TWENTY_FOUR_HOURS } },
      }),
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <TamaguiProvider config={config} defaultTheme={colorScheme === 'dark' ? 'dark' : 'light'}>
          <PersistQueryClientProvider
            client={queryClient}
            persistOptions={{ persister: queryPersister }}
          >
            <ApiProvider>
              <Stack screenOptions={{ headerShown: false }} />
              <StatusBar style="auto" />
            </ApiProvider>
          </PersistQueryClientProvider>
        </TamaguiProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
