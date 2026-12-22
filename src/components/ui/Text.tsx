import { Text as RNText, type TextProps } from 'react-native';
import { tabularNums, typography, useTheme, type ColorPalette, type TypographyVariant } from '@/theme';

interface Props extends TextProps {
  variant?: TypographyVariant;
  color?: keyof ColorPalette;
  /** Fiyat / puan */
  tabular?: boolean;
  center?: boolean;
}

export function Text({ variant = 'bodyMd', color = 'onSurface', tabular, center, style, ...rest }: Props) {
  const { colors } = useTheme();
  return (
    <RNText
      style={[typography[variant], { color: colors[color] }, tabular && tabularNums, center && { textAlign: 'center' }, style]}
      {...rest}
    />
  );
}
