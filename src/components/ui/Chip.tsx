import { Pressable, StyleSheet } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

interface Props {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
}

export function Chip({ label, selected, onPress, icon }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.full,
        backgroundColor: selected ? colors.primary : colors.surfaceContainerLowest,
        borderWidth: StyleSheet.hairlineWidth * 2,
        borderColor: selected ? colors.primary : colors.outlineVariant,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      {icon && <Icon name={icon} size={16} color={selected ? 'onPrimary' : 'onSurface'} />}
      <Text variant="labelMd" color={selected ? 'onPrimary' : 'onSurface'}>{label}</Text>
    </Pressable>
  );
}
