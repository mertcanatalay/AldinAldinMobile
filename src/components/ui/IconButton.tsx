import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';
import { radius, useTheme, type ColorPalette } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

interface Props extends Omit<PressableProps, 'children'> {
  icon: IconName;
  accessibilityLabel: string;
  size?: number;
  color?: keyof ColorPalette;
  /** Sağ üst sayaç */
  badge?: number;
  variant?: 'outline' | 'filled' | 'plain';
}

export function IconButton({ icon, size = 40, color = 'onSurface', badge, variant = 'outline', style, ...rest }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={6}
      style={(state) => [
        {
          width: size,
          height: size,
          borderRadius: radius.full,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: variant === 'filled' ? colors.primary : variant === 'outline' ? colors.surfaceContainerLowest : 'transparent',
          borderWidth: variant === 'outline' ? StyleSheet.hairlineWidth * 2 : 0,
          borderColor: colors.outlineVariant,
          opacity: state.pressed ? 0.7 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <Icon name={icon} size={Math.round(size / 2)} color={variant === 'filled' ? 'onPrimary' : color} />
      {!!badge && badge > 0 && (
        <View style={{ position: 'absolute', top: -4, right: -4, minWidth: 20, height: 20, paddingHorizontal: 4, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Text variant="labelSm" color="onPrimary" tabular>{badge > 99 ? '99+' : badge}</Text>
        </View>
      )}
    </Pressable>
  );
}
