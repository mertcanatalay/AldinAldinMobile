import { Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';

interface Props extends ViewProps {
  padding?: number;
  onPress?: PressableProps['onPress'];
  style?: StyleProp<ViewStyle>;
  selected?: boolean;
}

/** Tonal katman + ince kenarlık (gölge yok) */
export function Card({ padding = spacing.md, onPress, style, selected, children, ...rest }: Props) {
  const { colors } = useTheme();
  const base: ViewStyle = {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.lg,
    borderWidth: selected ? 2 : StyleSheet.hairlineWidth * 2,
    borderColor: selected ? colors.primary : colors.outlineVariant,
    padding,
  };
  if (!onPress) return <View style={[base, style]} {...rest}>{children}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [base, pressed && { borderColor: colors.primary }, style]} {...rest}>
      {children}
    </Pressable>
  );
}
