import { Text, View, useTheme } from '@tamagui/core';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet } from 'react-native';
// `LegacyPressable` is `@deprecated` in favor of a `Pressable` the library's
// own source references, but that replacement isn't actually part of this
// installed v3.3.0's compiled public API (checked lib/module/index.js) —
// `LegacyPressable` is the only one that resolves at runtime today.
import { LegacyPressable as GestureAwarePressable } from 'react-native-gesture-handler';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useProducts } from '@/api/queries';
import type { Product } from '@/api/schema';
import { resolveProductImages } from '@/assets/productImages';
import { ErrorState } from '@/components/ErrorState';
import { WishlistEmptyState } from '@/components/WishlistEmptyState';
import { formatPrice } from '@/lib/money';
import { config } from '@/theme/tamagui.config';
import { useWishlistStore } from '@/store/wishlist';
import { BackButton } from '@/ui/BackButton';
import { Icon } from '@/ui/Icon';
import { IconButton } from '@/ui/IconButton';

const dangerColor = config.tokens.color.error.val;
const SWIPE_ACTION_WIDTH = 88;

function RemoveSwipeAction({
  translation,
  onRemove,
}: {
  translation: SharedValue<number>;
  onRemove: () => void;
}) {
  // Matches react-native-gesture-handler's own documented pattern for
  // renderRightActions: driven by `translation` (the row's actual drag
  // distance), not `progress`, and clamped with Math.max so the button
  // stops at its natural resting position instead of continuing to slide
  // past it during an overshoot swipe (progress alone isn't clamped past
  // 1 on overshoot, which let the button overshoot past translateX: 0).
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: Math.max(translation.value, -SWIPE_ACTION_WIDTH) + SWIPE_ACTION_WIDTH }],
  }));

  return (
    <Animated.View style={[{ width: SWIPE_ACTION_WIDTH }, style]}>
      {/* No accessibilityRole/Label here — the always-visible ✕ button
          below already is the accessible way to remove a row. Exposing
          this too would mean a screen reader announces two identically-
          labelled "Remove X from wishlist" controls, one of them reachable
          only by a swipe gesture most screen reader users don't perform. */}
      <Pressable
        onPress={onRemove}
        importantForAccessibility="no-hide-descendants"
        style={{
          flex: 1,
          backgroundColor: dangerColor,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text fontFamily="body" fontSize="2" color="white" textTransform="uppercase">
          Remove
        </Text>
      </Pressable>
    </Animated.View>
  );
}

function WishlistRow({ product, onRemove }: { product: Product; onRemove: () => void }) {
  const theme = useTheme();

  return (
    <Swipeable
      renderRightActions={(_progress, translation) => (
        <RemoveSwipeAction translation={translation} onRemove={onRemove} />
      )}
      rightThreshold={SWIPE_ACTION_WIDTH / 2}
    >
      <View flexDirection="row" alignItems="center" gap="12" paddingVertical="8" backgroundColor="background">
        {/* A sibling of the Remove IconButton below, not a parent — same
            independent-controls shape as ProductCard's own navigation
            Pressable, so a tap here can never swallow or be swallowed by
            Remove's touch handling. Uses gesture-handler's own Pressable
            (not RN's core one, which Swipeable's own children are already
            wrapped in via its internal GestureDetector) — a plain RN
            Pressable here wins the touch via the legacy responder system
            before Swipeable's pan gesture can recognize a drag, so a swipe
            across this row misfired as a tap and navigated instead of
            revealing Remove (caught by Maestro Flow 5, confirmed on-device). */}
        <GestureAwarePressable
          onPress={() => router.push(`/product/${product.id}`)}
          accessibilityRole="button"
          accessibilityLabel={`${product.brand} ${product.name}, ${formatPrice(product.priceMinor)}`}
          style={{ flex: 1 }}
        >
          {({ pressed }) => (
            // Matches ProductCard's own pressed-opacity convention.
            <View flexDirection="row" alignItems="center" gap="12" opacity={pressed ? 0.8 : 1}>
              <View width="48" height="48" borderRadius="4" overflow="hidden" backgroundColor="backgroundMuted">
                <Image
                  testID="wishlist-row-image"
                  source={resolveProductImages(product)[0]}
                  style={{ flex: 1 }}
                  contentFit="cover"
                  accessible={false}
                />
              </View>
              <View flex={1} gap="4">
                <Text fontFamily="body" fontSize="1" letterSpacing={1} color="colorMuted" textTransform="uppercase">
                  {product.brand}
                </Text>
                <Text fontFamily="body" fontSize="3" color="color" numberOfLines={1}>
                  {product.name}
                </Text>
                <Text fontFamily="body" fontSize="2" color="color">
                  {formatPrice(product.priceMinor)}
                </Text>
              </View>
            </View>
          )}
        </GestureAwarePressable>
        {/* Swiping is the SHOULD-scope addition; this stays as the
            accessible, non-gesture way to do the same thing — a screen
            reader or keyboard user can't swipe a row. */}
        <IconButton
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onRemove();
          }}
          accessibilityLabel={`Remove ${product.name} from wishlist`}
        >
          <Icon name="close" size={16} color={theme.colorMuted.val} />
        </IconButton>
      </View>
    </Swipeable>
  );
}

export default function Wishlist() {
  const ids = useWishlistStore((state) => state.ids);
  const remove = useWishlistStore((state) => state.remove);
  // isLoadingError (not isError): a background refetch failing after the
  // product list already loaded shouldn't blank an otherwise-usable wishlist
  // with a full-screen error — see the matching comment in src/app/index.tsx.
  const { data, isPending, isLoadingError, refetch } = useProducts();
  const insets = useSafeAreaInsets();

  const productsById = new Map(data?.map((product) => [product.id, product]));
  const products = ids
    .map((id) => productsById.get(id))
    .filter((product): product is Product => product != null);

  return (
    <View flex={1} backgroundColor="background">
      <View
        flexDirection="row"
        alignItems="center"
        gap="8"
        paddingHorizontal="16"
        paddingTop={insets.top + 12}
        paddingBottom="16"
      >
        <BackButton />
        <Text fontFamily="heading" fontSize="4" color="color">
          Wishlist
        </Text>
      </View>

      {isPending ? (
        <View flex={1} alignItems="center" justifyContent="center">
          <Text fontFamily="body" fontSize="3" color="colorMuted">
            Loading…
          </Text>
        </View>
      ) : isLoadingError ? (
        <View flex={1} alignItems="center" justifyContent="center">
          <ErrorState message="Something went wrong." onRetry={() => refetch()} />
        </View>
      ) : ids.length === 0 ? (
        <View flex={1} alignItems="center" justifyContent="center">
          <WishlistEmptyState onBrowse={() => router.push('/')} />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(product) => product.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
          ItemSeparatorComponent={() => (
            <View height={StyleSheet.hairlineWidth} backgroundColor="borderColor" />
          )}
          renderItem={({ item }) => <WishlistRow product={item} onRemove={() => remove(item.id)} />}
        />
      )}
    </View>
  );
}
