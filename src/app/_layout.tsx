import { TamaguiProvider } from '@tamagui/core';
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ApiProvider } from '@/api/queries';
import { queryPersister } from '@/api/persister';
import { StartupBrand } from '@/components/StartupBrand';
import { config } from '@/theme/tamagui.config';

const TWENTY_FOUR_HOURS = 1000 * 60 * 60 * 24;

// Must run in global scope, not inside the component — expo-splash-screen's
// own API requires this to be called before any view hierarchy renders, so
// it can't be an effect. `StartupBrand` is what calls `hideAsync()` later,
// from its own first `onLayout`.
void SplashScreen.preventAutoHideAsync().catch(() => {});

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
            // Bumped when product data's shape changes incompatibly with what
            // may already be on disk — here, images went from remote Picsum
            // URLs to local asset angle keys. persistQueryClientRestore
            // discards the whole persisted cache on a buster mismatch
            // (verified in the installed @tanstack/query-persist-client-core
            // source), so this is the smallest fix: no custom migration code,
            // just a fresh fetch of the new fixtures on first load.
            persistOptions={{ persister: queryPersister, buster: 'photography-v1' }}
          >
            <ApiProvider>
              <Stack screenOptions={{ headerShown: false }} />
              <StatusBar style="auto" />
              <StartupBrand />
            </ApiProvider>
          </PersistQueryClientProvider>
        </TamaguiProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
