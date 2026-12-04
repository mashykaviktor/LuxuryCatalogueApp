import { Text, View } from '@tamagui/core';
import { Link } from 'expo-router';
import { useState } from 'react';
import { FlatList, RefreshControl, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CATEGORIES, type Category } from '@/api/schema';
import { useProducts } from '@/api/queries';
import { CatalogueSkeleton } from '@/components/CatalogueSkeleton';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ProductCard } from '@/components/ProductCard';
import { Chip } from '@/ui/Chip';
import { useWishlistCount } from '@/store/wishlist';

const FILTERS: { label: string; value: Category | undefined }[] = [
  { label: 'All', value: undefined },
  ...CATEGORIES.map((category) => ({
    label: category[0]!.toUpperCase() + category.slice(1),
    value: category,
  })),
];

export default function Catalogue() {
  const [category, setCategory] = useState<Category | undefined>(undefined);
  const { data, isPending, isError, isRefetching, refetch } = useProducts(category);
  const wishlistCount = useWishlistCount();
  const insets = useSafeAreaInsets();

  return (
    <View flex={1} backgroundColor="background">
      <View
        flexDirection="row"
        alignItems="center"
        justifyContent="space-between"
        paddingHorizontal="16"
        paddingTop={insets.top + 12}
      >
        <Text fontFamily="heading" fontSize="3" color="color">
          MAISON
        </Text>
        <Link href="/wishlist" accessibilityLabel={`Wishlist, ${wishlistCount} items`}>
          <Text fontFamily="body" fontSize="3" color="color">
            ♡{wishlistCount}
          </Text>
        </Link>
      </View>

      <Text fontFamily="heading" fontSize="4" color="color" paddingHorizontal="16" paddingTop="8">
        The Edit
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 16 }}
      >
        {FILTERS.map((filter) => (
          <Chip
            key={filter.label}
            label={filter.label}
            selected={category === filter.value}
            onPress={() => setCategory(filter.value)}
          />
        ))}
      </ScrollView>

      {isPending ? (
        <View paddingHorizontal="16">
          <CatalogueSkeleton />
        </View>
      ) : isError ? (
        <ErrorState message="Something went wrong." onRetry={() => refetch()} />
      ) : data.length === 0 ? (
        <EmptyState
          message="Nothing here yet"
          actionLabel="Show all"
          onAction={() => setCategory(undefined)}
        />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(product) => product.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 16, paddingHorizontal: 16 }}
          contentContainerStyle={{ gap: 16, paddingBottom: 32 }}
          renderItem={({ item }) => <ProductCard product={item} />}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                void refetch();
              }}
            />
          }
        />
      )}
    </View>
  );
}
