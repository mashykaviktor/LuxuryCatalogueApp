import { Text, View, useTheme } from '@tamagui/core';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

// Lives outside the component so it survives a remount of this component (or
// of the root layout around it) within the same JS process — a component-
// local useRef resets on every remount and would let the presentation
// replay. This only resets on a true cold start, when the module is
// evaluated fresh, which is the "once per process" behaviour this is for.
let hasPresentedStartupBrand = false;

/** Test-only seam for the module-level once-per-process guard above. */
export function resetStartupBrandForTests() {
  hasPresentedStartupBrand = false;
}

const DIVIDER_WIDTH = '32';
// A deliberate brand-presentation choice (Apple HIG / Material Motion /
// Android splash-screen guidance reviewed), not a technical loading
// requirement — BRAND_HOLD_MS holds the completed composition on screen
// before it exits, once decoration has finished revealing.
const DECORATION_MS = 700;
const BRAND_HOLD_MS = 800;
const EXIT_MS = 500;

/**
 * Brand overlay shown once per cold start, over the already-mounted app.
 * Dismisses the native splash on its own first layout (a real UI-painted
 * signal, not a bare mount effect) and never gates on query/wishlist/network
 * readiness. See docs/HANDOVER.md Phase E.10 for the full design rationale.
 */
export function StartupBrand() {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'presenting' | 'done'>(() =>
    hasPresentedStartupBrand ? 'done' : 'presenting',
  );

  const hasHandledReady = useRef(false);
  const isMounted = useRef(true);

  const decorationOpacity = useSharedValue(0);
  const decorationTranslateY = useSharedValue(8);
  const overlayOpacity = useSharedValue(1);

  // Only flips a plain ref, never reads/writes a shared value — an in-flight
  // animation's own completion callback still fires after unmount (shared
  // values outlive the component), `finish` below is what no-ops it safely.
  useEffect(() => () => {
    isMounted.current = false;
  }, []);

  const finish = useCallback(() => {
    if (!isMounted.current) return;
    hasPresentedStartupBrand = true;
    setPhase('done');
  }, []);

  const handleReady = useCallback(
    (_event: LayoutChangeEvent) => {
      if (hasHandledReady.current) return;
      hasHandledReady.current = true;

      // A rejection here only means the call itself failed (e.g. the splash
      // was already hidden) — it does not prove the native splash is
      // actually gone, so this just stops it surfacing as an unhandled
      // promise rejection, nothing stronger.
      void SplashScreen.hideAsync().catch(() => {});

      if (reducedMotion) {
        finish();
        return;
      }

      decorationOpacity.value = withTiming(1, { duration: DECORATION_MS, easing: Easing.out(Easing.cubic) });
      decorationTranslateY.value = withTiming(0, { duration: DECORATION_MS, easing: Easing.out(Easing.cubic) });
      overlayOpacity.value = withDelay(
        DECORATION_MS + BRAND_HOLD_MS,
        withTiming(0, { duration: EXIT_MS, easing: Easing.inOut(Easing.cubic) }, (finished) => {
          if (finished) scheduleOnRN(finish);
        }),
      );
    },
    // Shared values deliberately excluded — useSharedValue's return identity
    // is stable for the component's whole lifetime (like a ref), and listing
    // a SharedValue as a hook dependency is what the lint rule below reads
    // as "memoized", after which it refuses any later mutation of it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reducedMotion, finish],
  );

  const decorationStyle = useAnimatedStyle(() => ({
    opacity: decorationOpacity.value,
    transform: [{ translateY: decorationTranslateY.value }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  if (phase === 'done') return null;

  return (
    <Animated.View
      // Purely decorative and transient — intentionally excluded from the
      // accessibility tree and never hit-testable, so there's no accessible
      // query this could use instead (CLAUDE.md's testID carve-out).
      testID="startup-brand"
      onLayout={handleReady}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        StyleSheet.absoluteFill,
        overlayStyle,
        { backgroundColor: theme.background.val, alignItems: 'center', justifyContent: 'center' },
      ]}
    >
      <Text fontFamily="heading" fontSize="5" letterSpacing={2} textTransform="uppercase" color="color">
        MAISON
      </Text>
      <Animated.View style={[decorationStyle, { alignItems: 'center', marginTop: 12 }]}>
        <View width={DIVIDER_WIDTH} height={StyleSheet.hairlineWidth} backgroundColor="accent" />
        <Text
          fontFamily="body"
          fontSize="1"
          letterSpacing={2}
          textTransform="uppercase"
          color="colorMuted"
          marginTop="8"
        >
          THE CURATED EDIT
        </Text>
      </Animated.View>
    </Animated.View>
  );
}
