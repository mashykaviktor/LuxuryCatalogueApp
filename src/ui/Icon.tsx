import { Ionicons, type IoniconsIconName } from '@react-native-vector-icons/ionicons';
import type { TextProps, TextStyle } from 'react-native';

// Hides the vendor import behind one seam — swapping icon providers later
// only touches this file. `allowFontScaling` defaults to false upstream;
// capping it at 1.3x instead matches the Dynamic Type behavior every glyph
// in this app already had before this component existed.
export function Icon({
  name,
  size = 20,
  color,
  ...rest
}: {
  name: IoniconsIconName;
  size?: number;
  color: TextStyle['color'];
} & TextProps) {
  return (
    <Ionicons
      name={name}
      size={size}
      color={color}
      allowFontScaling
      maxFontSizeMultiplier={1.3}
      {...rest}
    />
  );
}
