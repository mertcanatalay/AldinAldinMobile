import { View } from 'react-native';
import { Text } from './Text';

/** Sipariş özeti satırı: "Ara Toplam ..... ₺3.848" */
export function SummaryRow({ label, value, strong, accent }: { label: string; value: string; strong?: boolean; accent?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <Text variant={strong ? 'titleMd' : 'bodyMd'} color={strong ? 'onSurface' : 'onSurfaceVariant'}>{label}</Text>
      <Text variant={strong ? 'headlineSm' : 'titleSm'} color={accent ? 'success' : strong ? 'primary' : 'onSurface'} tabular>{value}</Text>
    </View>
  );
}
