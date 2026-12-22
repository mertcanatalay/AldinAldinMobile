import * as Haptics from 'expo-haptics';
import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { radius, spacing, useTheme, type ColorPalette } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

interface Props extends Omit<PressableProps, 'style' | 'children'> {
  title: string;
  variant?: Variant;
  size?: 'md' | 'lg';
  icon?: IconName;
  iconRight?: IconName;
  /** Sağda vurgulu değer (ör. toplam tutar) */
  trailing?: string;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

const palette: Record<Variant, { bg: keyof ColorPalette; fg: keyof ColorPalette; border?: keyof ColorPalette }> = {
  primary: { bg: 'primary', fg: 'onPrimary' },
  secondary: { bg: 'surfaceContainerLow', fg: 'onSurface' },
  outline: { bg: 'surfaceContainerLowest', fg: 'onSurface', border: 'outlineVariant' },
  ghost: { bg: 'surface', fg: 'primary' },
  danger: { bg: 'surfaceContainerLowest', fg: 'error', border: 'outlineVariant' },
};

export function Button({ title, variant = 'primary', size = 'lg', icon, iconRight, trailing, loading, fullWidth = true, disabled, style, onPress, ...rest }: Props) {
  const { colors } = useTheme();
  const p = palette[variant];
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={(e) => {
        if (variant === 'primary') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.(e);
      }}
      style={({ pressed }) => [
        s.base,
        size === 'lg' ? s.lg : s.md,
        { backgroundColor: colors[p.bg], borderColor: p.border ? colors[p.border] : 'transparent' },
        fullWidth && s.full,
        pressed && { opacity: 0.85 },
        inactive && { opacity: 0.55 },
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={colors[p.fg]} />
      ) : (
        <>
          <View style={s.row}>
            {icon && <Icon name={icon} size={20} color={p.fg} />}
            <Text variant="labelLg" color={p.fg}>{title}</Text>
            {iconRight && <Icon name={iconRight} size={20} color={p.fg} />}
          </View>
          {trailing && (
            <>
              <View style={[s.divider, { backgroundColor: colors[p.fg] }]} />
              <Text variant="labelLg" color={p.fg} tabular>{trailing}</Text>
            </>
          )}
        </>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.full,
    borderWidth: StyleSheet.hairlineWidth * 2,
    paddingHorizontal: spacing.lg,
  },
  md: { minHeight: 40 },
  lg: { minHeight: 52 },
  full: { alignSelf: 'stretch' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  divider: { width: 1, height: 18, opacity: 0.3, marginHorizontal: spacing.xs },
});
