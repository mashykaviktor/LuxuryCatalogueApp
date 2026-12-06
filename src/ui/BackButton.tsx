import { useTheme } from '@tamagui/core';

import { navigateBack } from '@/lib/navigation';
import { Icon } from '@/ui/Icon';
import { IconButton } from '@/ui/IconButton';

// One component, used by every screen that has a back control, instead of
// each screen duplicating the same Pressable.
export function BackButton() {
  const theme = useTheme();

  return (
    <IconButton onPress={navigateBack} accessibilityLabel="Back">
      <Icon name="chevron-back" size={18} color={theme.color.val} />
    </IconButton>
  );
}
