import { Text, View, useTheme } from '@tamagui/core';
import { Link } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CATEGORIES, type Category } from '@/api/schema';
import { useProducts } from '@/api/queries';
import { CatalogueSkeleton } from '@/components/CatalogueSkeleton';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ProductCard } from '@/components/ProductCard';
import { MIN_TOUCH_TARGET } from '@/theme/tamagui.config';
import { Chip } from '@/ui/Chip';
import { Icon } from '@/ui/Icon';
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
  const theme = useTheme();

  return (
    <View>
      <View
        flexDirection="row"
        flexWrap="wrap"
        alignItems="center"
        justifyContent="space-between"
        gap="8"
        paddingHorizontal="16"
        paddingTop={insets.top + 12}
      >
        {/* Small-caps, letter-spaced wordmark — matches the brand-label
            treatment already used on every ProductCard (MAISON ARLO,
            VELLUM & CO, …) so this reads as a lockup, not a second heading
            competing with "The Edit" below. Being this much smaller than
            before also keeps it well clear of wrapping mid-word at large
            accessibility text sizes; `maxFontSizeMultiplier` is a further,
            narrowly-scoped cap justified by it being a logotype, not body
            content. */}
        <Text
          fontFamily="body"
          fontSize="1"
          letterSpacing={1}
          textTransform="uppercase"
          color="colorMuted"
          numberOfLines={1}
          maxFontSizeMultiplier={1.5}
        >
          MAISON
        </Text>
        <Link href="/wishlist" asChild>
          {/* A fixed-size icon (HeartGlyph is its own component, used for
              the toggle states on ProductCard/product detail) would be a
              toggle-state visual this isn't — this is a plain nav
              indicator — but the same flexWrap + gap fix is what actually
              resolves the reported AX5 defect: previously this sat in a
              `space-between` row with no wrap, so at large accessibility
              text sizes it grew wide enough to clip past the right edge.
              Now it simply drops to its own line if it doesn't fit.
              No `accessibilityRole` here — `asChild` makes Link forward its
              own `role="link"` onto this Pressable, which wins over
              `accessibilityRole` wherever both are set, so setting
              "button" here would just be a dead, contradictory prop. */}
          <Pressable
            accessibilityLabel={`Wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
            // A real 48×48 minimum via plain RN style (not a Tamagui token
            // prop, so there's no risk of a non-scale number silently
            // snapping to the nearest token — the bug a hitSlop-based
            // approach here previously had) rather than relying on hitSlop
            // to reach the touch-target minimum from a smaller visual row.
            style={{
              minWidth: MIN_TOUCH_TARGET,
              minHeight: MIN_TOUCH_TARGET,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View flexDirection="row" alignItems="center" gap="4">
              <Icon name="heart-outline" size={16} color={theme.color.val} />
              <Text fontFamily="body" fontSize="2" color="color">
                {wishlistCount}
              </Text>
            </View>
          </Pressable>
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
