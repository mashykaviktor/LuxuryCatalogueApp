import { Image } from 'expo-image';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useState } from 'react';
import { View, type ImageRequireSource, type LayoutChangeEvent } from 'react-native';

import { config } from '@/theme/tamagui.config';

import { rubberBand, snapIndex } from './snap';

const dotColor = config.tokens.color.gold.val;

function Dot({
  index,
  translateX,
  pageWidth,
}: {
  index: number;
  translateX: SharedValue<number>;
  pageWidth: SharedValue<number>;
}) {
  const style = useAnimatedStyle(() => {
    const progress = pageWidth.value === 0 ? 0 : -translateX.value / pageWidth.value;
    // An elongated capsule for the active dot, not opacity alone — a
    // consistently visible shape difference reads more reliably than a
    // brightness difference across both themes and display conditions.
    // Both are plain style interpolations off shared values already driven
    // elsewhere (the drag gesture, `goTo`'s withSpring) — no new animation
    // trigger, so this doesn't change reduced-motion behavior.
    return {
      opacity: interpolate(progress, [index - 1, index, index + 1], [0.35, 1, 0.35], Extrapolation.CLAMP),
      width: interpolate(progress, [index - 1, index, index + 1], [6, 18, 6], Extrapolation.CLAMP),
    };
  });

  return (
    <Animated.View
      style={[{ height: 6, borderRadius: 3, backgroundColor: dotColor, marginHorizontal: 3 }, style]}
    />
  );
}

export function ImageCarousel({
  images,
  label,
}: {
  images: ImageRequireSource[];
  label: string;
}) {
  const [pageWidth, setPageWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const pageWidthSV = useSharedValue(0);
  const translateX = useSharedValue(0);
  const startX = useSharedValue(0);

  function goTo(next: number) {
    // images is never actually empty in this app (schema.ts enforces
    // images.min(1)), but clamping the upper bound at 0 rather than -1
    // keeps this correct even if ImageCarousel were ever reused somewhere
    // that doesn't guarantee that.
    const clamped = Math.min(Math.max(next, 0), Math.max(images.length - 1, 0));
    setActiveIndex(clamped);
    translateX.value = withSpring(-clamped * pageWidthSV.value);
  }

  const pan = usePanGesture({
    activeOffsetX: [-10, 10],
    failOffsetY: [-20, 20],
    onBegin: () => {
      startX.value = translateX.value;
    },
    onUpdate: (event) => {
      if (pageWidthSV.value === 0) return;
      const min = -(images.length - 1) * pageWidthSV.value;
      translateX.value = rubberBand(startX.value + event.translationX, min, 0, pageWidthSV.value);
    },
    onDeactivate: (event) => {
      if (pageWidthSV.value === 0) return;
      const currentIndex = Math.round(-startX.value / pageWidthSV.value);
      const next = snapIndex({
        currentIndex,
        translationX: event.translationX,
        velocityX: event.velocityX,
        pageWidth: pageWidthSV.value,
        pageCount: images.length,
      });
      translateX.value = withSpring(-next * pageWidthSV.value);
      scheduleOnRN(setActiveIndex, next);
    },
  });

  // Re-sync the track to the current page on every layout pass (not just
  // mount) — an orientation change calls this with a new width, and without
  // re-deriving translateX from it the track stays offset by the old width
  // while the pages themselves re-render at the new one.
  function resyncTrack(previousWidth: number, width: number) {
    translateX.value = previousWidth > 0 ? (translateX.value / previousWidth) * width : translateX.value;
  }

  const trackStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  function handleLayout(event: LayoutChangeEvent) {
    const width = event.nativeEvent.layout.width;
    const previousWidth = pageWidthSV.value;
    setPageWidth(width);
    pageWidthSV.value = width;
    resyncTrack(previousWidth, width);
  }

  return (
    <View
      onLayout={handleLayout}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`${label} images`}
      accessibilityValue={{
        min: 1,
        max: images.length,
        now: activeIndex + 1,
        text: `Image ${activeIndex + 1} of ${images.length}`,
      }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'increment') goTo(activeIndex + 1);
        else if (event.nativeEvent.actionName === 'decrement') goTo(activeIndex - 1);
      }}
    >
      {/* aspectRatio on this wrapper (not just on each page below) means it
          reserves the correct height from its own width as soon as flex
          layout resolves it — before handleLayout's state even updates.
          Without it, this whole area collapses to zero height for one
          frame, since the Image elements below have no size until
          pageWidth state catches up. Kept off the outer accessible View
          so it doesn't also clip the dots row underneath. */}
      <View style={{ overflow: 'hidden', aspectRatio: 4 / 5 }}>
        <GestureDetector gesture={pan}>
          <Animated.View style={[{ flexDirection: 'row' }, trackStyle]}>
            {/* Keyed by index, not the source itself: product.images (and so
                this list) is fixed for the carousel's whole mounted
                lifetime — a different product fully remounts the screen,
                it never reorders in place — and require()'d sources aren't
                reliably unique primitives anyway (plain numbers in a real
                Metro bundle, but jest-expo's own asset-mock object under
                test, which React can't key on directly). */}
            {images.map((source, index) => (
              <Image
                key={index}
                testID="carousel-image"
                source={source}
                style={{ width: pageWidth, aspectRatio: 4 / 5 }}
                contentFit="cover"
                accessible={false}
              />
            ))}
          </Animated.View>
        </GestureDetector>
      </View>

      {images.length > 1 ? (
        // marginTop 16, not 8 — separates the pagination from the photo's
        // lower edge instead of sitting flush against it.
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 16 }}>
          {images.map((_source, index) => (
            <Dot key={index} index={index} translateX={translateX} pageWidth={pageWidthSV} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
