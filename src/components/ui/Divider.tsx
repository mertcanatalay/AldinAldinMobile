import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';

export function Divider({ spacing = 0 }: { spacing?: number }) {
  const { colors } = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth * 2, backgroundColor: colors.outlineVariant, marginVertical: spacing }} />;
}
