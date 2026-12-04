import { Text, View } from '@tamagui/core';
import * as Haptics from 'expo-haptics';
import { Link, useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useProduct } from '@/api/queries';
import { NotFoundError } from '@/api/client';
import { resolveProductImages } from '@/assets/productImages';
import { ErrorState } from '@/components/ErrorState';
import { ImageCarousel } from '@/components/ImageCarousel';
import { formatPrice } from '@/lib/money';
import { navigateBack } from '@/lib/navigation';
import { useIsWishlisted, useWishlistStore } from '@/store/wishlist';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { LinkText } from '@/ui/LinkText';

// Rendered in every state (loading/error/404/loaded), not just the happy
// path — previously only the loaded product showed a back button, so a
// generic fetch error left the screen with no way back except the native
// swipe-back gesture.
function ProductHeader({ insets, right }: { insets: EdgeInsets; right?: ReactNode }) {
  return (
    <View
      flexDirection="row"
      alignItems="center"
      justifyContent="space-between"
      paddingHorizontal="16"
      paddingTop={insets.top + 12}
    >
      <Pressable
        onPress={navigateBack}
        accessibilityRole="button"
        accessibilityLabel="Back"
        hitSlop={8}
      >
        <Text fontFamily="body" fontSize="4" color="color">
          ‹
        </Text>
      </Pressable>
      {right}
    </View>
  );
}

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: product, isPending, isError, isLoadingError, error, refetch } = useProduct(id);
  const wishlisted = useIsWishlisted(id);
  const toggle = useWishlistStore((state) => state.toggle);
  const insets = useSafeAreaInsets();

  // A 404 is checked via `isError`, not `isLoadingError`, deliberately: a
  // missing product is a definitive fact about the product (per the brief's
  // own retry policy below), so it should win even if a stale cached copy
  // exists from an earlier successful fetch — unlike a generic transient
  // error (below), which shouldn't blank an already-loaded product.
  if (isError && error instanceof NotFoundError) {
    return (
      <View flex={1} backgroundColor="background">
        <ProductHeader insets={insets} />
        <View flex={1} alignItems="center" justifyContent="center" gap="16" padding="16">
          <Text fontFamily="body" fontSize="3" color="color" textAlign="center">
            This piece is no longer available
          </Text>
          <Link href="/" accessibilityLabel="Back to catalogue">
            <LinkText label="Back to catalogue" />
          </Link>
        </View>
      </View>
    );
  }

  // isLoadingError, not isError: once a product has loaded (including via
  // placeholderData), a later background refetch failing shouldn't blank an
  // already-usable product with a full-screen error — isLoadingError is
  // false in that case (TanStack Query keeps `product` and flips
  // `isRefetchError` instead), so this falls through to the normal render.
  if (isLoadingError) {
    return (
      <View flex={1} backgroundColor="background">
        <ProductHeader insets={insets} />
        <View flex={1} alignItems="center" justifyContent="center">
          <ErrorState message="Something went wrong." onRetry={() => refetch()} />
        </View>
      </View>
    );
  }

  if (isPending || !product) {
    return (
      <View flex={1} backgroundColor="background">
        <ProductHeader insets={insets} />
        <View flex={1} alignItems="center" justifyContent="center">
          <Text fontFamily="body" fontSize="3" color="colorMuted">
            Loading…
          </Text>
        </View>
      </View>
    );
  }

  const soldOut = product.stock === 0;
  const lowStock = product.stock > 0 && product.stock <= 2;

  const handleToggle = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggle(product.id);
  };

  return (
    <View flex={1} backgroundColor="background">
      <ProductHeader
        insets={insets}
        right={
          <Pressable
            onPress={handleToggle}
            accessibilityRole="button"
            accessibilityLabel="Wishlist"
            accessibilityState={{ selected: wishlisted }}
            hitSlop={8}
          >
            <Text fontSize="4" color={wishlisted ? 'accent' : 'colorMuted'}>
              {wishlisted ? '♥' : '♡'}
            </Text>
          </Pressable>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <View margin="16" borderRadius="8" overflow="hidden" backgroundColor="backgroundMuted">
          <ImageCarousel images={resolveProductImages(product)} label={product.name} />
        </View>

        <View paddingHorizontal="16" gap="4">
          <Text fontFamily="body" fontSize="1" letterSpacing={1} color="colorMuted" textTransform="uppercase">
            {product.brand}
          </Text>
          <Text fontFamily="heading" fontSize="3" color="color">
            {product.name}
          </Text>
          <View flexDirection="row" alignItems="center" gap="8" marginTop="8">
            <Text fontFamily="body" fontSize="3" color="color">
              {formatPrice(product.priceMinor)}
            </Text>
            {product.membersOnly ? <Badge label="Members only" tone="accent" /> : null}
          </View>
          {soldOut || lowStock ? (
            <View marginTop="4">
              <Badge
                label={soldOut ? 'Sold out' : `Only ${product.stock} left`}
                tone={soldOut ? 'danger' : 'muted'}
                size="2"
              />
            </View>
          ) : null}
          <Text fontFamily="body" fontSize="2" color="colorMuted" marginTop="16">
            {product.description}
          </Text>
        </View>
      </ScrollView>

      <View paddingHorizontal="16" paddingTop="16" paddingBottom={insets.bottom + 16}>
        <Button
          label={wishlisted ? 'Saved ✓' : 'Add to wishlist'}
          onPress={handleToggle}
          accessibilityLabel={wishlisted ? 'Saved to wishlist' : 'Add to wishlist'}
          accessibilityState={{ selected: wishlisted }}
        />
      </View>
    </View>
  );
}
