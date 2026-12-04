import { Text, View } from '@tamagui/core';
import { Link } from 'expo-router';
import { useState } from 'react';
import { FlatList, RefreshControl, ScrollView } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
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

// Shared across every data state (loading/error/empty/loaded) so the chip
// row's flexWrap has somewhere to grow into — at large accessibility text
// sizes the row wraps to multiple lines, and this header only stays fully
// reachable if its parent can scroll (see the FlatList/ScrollView split below).
function CatalogueHeader({
  wishlistCount,
  insets,
  category,
  onSelectCategory,
}: {
  wishlistCount: number;
  insets: EdgeInsets;
  category: Category | undefined;
  onSelectCategory: (category: Category | undefined) => void;
}) {
  return (
    <View>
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

      <View
        flexDirection="row"
        flexWrap="wrap"
        gap="8"
        paddingHorizontal="16"
        paddingVertical="16"
      >
        {FILTERS.map((filter) => (
          <Chip
            key={filter.label}
            label={filter.label}
            selected={category === filter.value}
            onPress={() => onSelectCategory(filter.value)}
          />
        ))}
      </View>
    </View>
  );
}

export default function Catalogue() {
  const [category, setCategory] = useState<Category | undefined>(undefined);
  // isLoadingError (not isError): a background refetch failing after data
  // already loaded shouldn't blank an otherwise-usable grid with a
  // full-screen error — isLoadingError is false in that case (TanStack
  // Query keeps `data` and flips `isRefetchError` instead), so the FlatList
  // branch below still renders.
  const { data, isPending, isLoadingError, isRefetching, refetch } = useProducts(category);
  const wishlistCount = useWishlistCount();
  const insets = useSafeAreaInsets();

  const header = (
    <CatalogueHeader
      wishlistCount={wishlistCount}
      insets={insets}
      category={category}
      onSelectCategory={setCategory}
    />
  );

  return (
    <View flex={1} backgroundColor="background">
      {isPending ? (
        <ScrollView>
          {header}
          <View paddingHorizontal="16">
            <CatalogueSkeleton />
          </View>
        </ScrollView>
      ) : isLoadingError ? (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          {header}
          <View flex={1} alignItems="center" justifyContent="center">
            <ErrorState message="Something went wrong." onRetry={() => refetch()} />
          </View>
        </ScrollView>
      ) : data.length === 0 ? (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          {header}
          <View flex={1} alignItems="center" justifyContent="center">
            <EmptyState
              message="Nothing here yet"
              actionLabel="Show all"
              onAction={() => setCategory(undefined)}
            />
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(product) => product.id}
          numColumns={2}
          ListHeaderComponent={header}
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
