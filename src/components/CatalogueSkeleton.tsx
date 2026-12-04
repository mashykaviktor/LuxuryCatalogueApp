import { View } from '@tamagui/core';

function SkeletonCard() {
  return (
    <View flex={1}>
      <View aspectRatio={4 / 5} borderRadius="8" backgroundColor="backgroundMuted" />
      <View marginTop="8" height="12" width="60%" borderRadius="4" backgroundColor="backgroundMuted" />
      <View marginTop="4" height="16" width="80%" borderRadius="4" backgroundColor="backgroundMuted" />
    </View>
  );
}

export function CatalogueSkeleton() {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading products"
      gap="16"
    >
      {[0, 1, 2].map((row) => (
        <View key={row} flexDirection="row" gap="16">
          <SkeletonCard />
          <SkeletonCard />
        </View>
      ))}
    </View>
  );
}
