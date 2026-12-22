import { View } from 'react-native';
import type { OrderStatus } from '@/api/types';
import { radius, spacing, useTheme, type ColorPalette } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

interface Props {
  label: string;
  tone?: 'neutral' | 'primary' | 'accent' | 'success' | 'error';
  icon?: IconName;
}

const tones: Record<NonNullable<Props['tone']>, [keyof ColorPalette, keyof ColorPalette]> = {
  neutral: ['surfaceContainerHigh', 'onSurfaceVariant'],
  primary: ['primaryContainer', 'onPrimary'],
  accent: ['secondaryContainer', 'onSecondaryContainer'],
  success: ['successContainer', 'success'],
  error: ['errorContainer', 'onErrorContainer'],
};

export function Badge({ label, tone = 'neutral', icon }: Props) {
  const { colors } = useTheme();
  const [bg, fg] = tones[tone];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.full, backgroundColor: colors[bg] }}>
      {icon && <Icon name={icon} size={14} color={fg} />}
      <Text variant="labelSm" color={fg}>{label}</Text>
    </View>
  );
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const map: Record<OrderStatus, Props> = {
    Hazırlanıyor: { label: 'Hazırlanıyor', tone: 'accent', icon: 'inventory-2' },
    Kargoda: { label: 'Kargoda', tone: 'primary', icon: 'local-shipping' },
    'Teslim Edildi': { label: 'Teslim Edildi', tone: 'success', icon: 'check-circle' },
    İptal: { label: 'İptal', tone: 'error', icon: 'cancel' },
  };
  return <Badge {...map[status]} />;
}
