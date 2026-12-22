import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';
import { Icon } from './Icon';
import { Text } from './Text';

interface Props {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
}

export function QuantityStepper({ value, onChange, min = 1, max = 99, size = 'md' }: Props) {
  const { colors } = useTheme();
  const h = size === 'sm' ? 32 : 44;
  const step = (d: number) => {
    const next = Math.min(max, Math.max(min, value + d));
    if (next !== value) {
      void Haptics.selectionAsync();
      onChange(next);
    }
  };
  const btn = (icon: 'remove' | 'add', d: number, disabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={d < 0 ? 'Azalt' : 'Arttır'}
      disabled={disabled}
      onPress={() => step(d)}
      hitSlop={4}
      style={{ width: h, height: h, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.35 : 1 }}
    >
      <Icon name={icon} size={size === 'sm' ? 16 : 20} />
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', borderRadius: radius.full, borderWidth: StyleSheet.hairlineWidth * 2, borderColor: colors.outlineVariant, backgroundColor: colors.surfaceContainerLowest }}>
      {btn('remove', -1, value <= min)}
      <Text variant={size === 'sm' ? 'labelMd' : 'titleMd'} tabular style={{ minWidth: spacing.lg, textAlign: 'center' }}>{value}</Text>
      {btn('add', 1, value >= max)}
    </View>
  );
}
