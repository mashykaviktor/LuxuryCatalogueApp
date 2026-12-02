import { Text, View } from '@tamagui/core';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useProducts } from '@/api/queries';
import type { Product } from '@/api/schema';
import { EmptyState } from '@/components/EmptyState';
import { formatPrice } from '@/lib/money';
import { useWishlistStore } from '@/store/wishlist';

function WishlistRow({ product, onRemove }: { product: Product; onRemove: () => void }) {
  return (
    <View flexDirection="row" alignItems="center" gap="12" paddingVertical="8">
      <View width="48" height="48" borderRadius="4" overflow="hidden" backgroundColor="backgroundMuted">
        <Image source={{ uri: product.images[0] }} style={{ flex: 1 }} contentFit="cover" accessible={false} />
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
      <Pressable
        onPress={onRemove}
        accessibilityRole="button"
        accessibilityLabel={`Remove ${product.name} from wishlist`}
        hitSlop={8}
      >
        <Text fontSize="3" color="colorMuted">
          ✕
        </Text>
      </Pressable>
    </View>
  );
}

export default function Wishlist() {
  const ids = useWishlistStore((state) => state.ids);
  const remove = useWishlistStore((state) => state.remove);
  const { data, isPending } = useProducts();
  const insets = useSafeAreaInsets();

  const productsById = new Map(data?.map((product) => [product.id, product]));
  const products = ids
    .map((id) => productsById.get(id))
    .filter((product): product is Product => product != null);

  return (
    <View flex={1} backgroundColor="background">
      <Text
        fontFamily="heading"
        fontSize="4"
        color="color"
        paddingHorizontal="16"
        paddingTop={insets.top + 12}
        paddingBottom="16"
      >
        Wishlist
      </Text>

      {isPending ? (
        <View flex={1} alignItems="center" justifyContent="center">
          <Text fontFamily="body" fontSize="3" color="colorMuted">
            Loading…
          </Text>
        </View>
      ) : ids.length === 0 ? (
        <EmptyState
          message="Your wishlist is empty"
          actionLabel="Browse the edit"
          onAction={() => router.push('/')}
        />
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
