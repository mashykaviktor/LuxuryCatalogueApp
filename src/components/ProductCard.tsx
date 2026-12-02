import { Text, View } from '@tamagui/core';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable } from 'react-native';

import { formatPrice } from '@/lib/money';
import type { Product } from '@/api/schema';
import { useIsWishlisted, useWishlistStore } from '@/store/wishlist';

export function ProductCard({ product }: { product: Product }) {
  const wishlisted = useIsWishlisted(product.id);
  const toggle = useWishlistStore((state) => state.toggle);
  const soldOut = product.stock === 0;

  return (
    <Pressable
      onPress={() => router.push(`/product/${product.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${product.brand} ${product.name}, ${formatPrice(product.priceMinor)}${
        soldOut ? ', sold out' : product.membersOnly ? ', members only' : ''
      }`}
      style={{ flex: 1 }}
    >
      <View aspectRatio={4 / 5} borderRadius="8" overflow="hidden" backgroundColor="backgroundMuted">
        <Image
          source={{ uri: product.images[0] }}
          style={{ flex: 1 }}
          contentFit="cover"
          accessible={false}
        />
        <View position="absolute" top="8" right="8">
          <Pressable
            onPress={(event) => {
              event.stopPropagation();
              toggle(product.id);
            }}
            accessibilityRole="button"
            accessibilityLabel="Wishlist"
            accessibilityState={{ selected: wishlisted }}
            hitSlop={8}
          >
            {/* This sits on top of a photo, not the themed background, so it
                needs a fixed-contrast scrim rather than a theme color — a
                dark-mode `backgroundStrong` (near-black) would be nearly
                invisible against most product photography. */}
            <View
              width="24"
              height="24"
              borderRadius="pill"
              backgroundColor="rgba(0,0,0,0.35)"
              alignItems="center"
              justifyContent="center"
            >
              <Text fontSize="4" color={wishlisted ? 'accent' : 'white'}>
                {wishlisted ? '♥' : '♡'}
              </Text>
            </View>
          </Pressable>
        </View>
      </View>

      <Text
        marginTop="8"
        fontFamily="body"
        fontSize="1"
        letterSpacing={1}
        color="colorMuted"
        textTransform="uppercase"
      >
        {product.brand}
      </Text>
      <Text marginTop="4" fontFamily="body" fontSize="3" color="color" numberOfLines={2}>
        {product.name}
      </Text>
      <View marginTop="4" flexDirection="row" alignItems="center" gap="8">
        <Text fontFamily="body" fontSize="3" color="color">
          {formatPrice(product.priceMinor)}
        </Text>
        {soldOut ? (
          <Text fontFamily="body" fontSize="1" color="colorMuted" textTransform="uppercase">
            Sold out
          </Text>
        ) : product.membersOnly ? (
          <Text fontFamily="body" fontSize="1" color="accent" textTransform="uppercase">
            Members
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
