import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, spacing, useTheme } from '@/theme';
import { Icon } from './Icon';
import { IconButton } from './IconButton';
import { Input } from './Input';
import { Text } from './Text';

interface Props<T> {
  label: string;
  placeholder: string;
  value?: string;
  options: T[];
  getLabel: (o: T) => string;
  onSelect: (o: T) => void;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

/** Aranabilir seçim listesi (il / ilçe gibi uzun listeler için tam ekran sayfa) */
export function SelectSheet<T>({ label, placeholder, value, options, getLabel, onSelect, disabled, loading, error }: Props<T>) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return q ? options.filter((o) => getLabel(o).toLocaleLowerCase('tr-TR').includes(q)) : options;
  }, [options, query, getLabel]);

  return (
    <View style={{ gap: spacing.xs, flex: 1 }}>
      <Text variant="labelMd" color="onSurfaceVariant">{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value || placeholder}`}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={{
          minHeight: 52,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: spacing.md,
          borderRadius: radius.md,
          borderWidth: StyleSheet.hairlineWidth * 2,
          borderColor: error ? colors.error : colors.outlineVariant,
          backgroundColor: colors.surfaceContainerLowest,
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <Text variant="bodyLg" color={value ? 'onSurface' : 'outline'} style={{ flex: 1 }} numberOfLines={1}>
          {loading ? 'Yükleniyor...' : value || placeholder}
        </Text>
        <Icon name="expand-more" color="onSurfaceVariant" />
      </Pressable>
      {error && <Text variant="bodySm" color="error">{error}</Text>}

      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: spacing.page, gap: spacing.sm }}>
            <Text variant="titleLg" style={{ flex: 1 }}>{label} seçin</Text>
            <IconButton icon="close" accessibilityLabel="Kapat" onPress={() => setOpen(false)} />
          </View>
          <View style={{ paddingHorizontal: spacing.page, paddingBottom: spacing.sm }}>
            <Input icon="search" placeholder={`${label} ara...`} value={query} onChangeText={setQuery} autoFocus autoCorrect={false} />
          </View>
          <FlatList
            data={filtered}
            keyExtractor={(o, i) => `${getLabel(o)}-${i}`}
            keyboardShouldPersistTaps="handled"
            ItemSeparatorComponent={() => <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.outlineVariant, marginHorizontal: spacing.page }} />}
            ListEmptyComponent={<Text color="onSurfaceVariant" center style={{ padding: spacing.xl }}>Sonuç bulunamadı</Text>}
            renderItem={({ item }) => {
              const l = getLabel(item);
              return (
                <Pressable
                  onPress={() => {
                    onSelect(item);
                    setQuery('');
                    setOpen(false);
                  }}
                  style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.page, paddingVertical: spacing.md, backgroundColor: pressed ? colors.surfaceContainerLow : 'transparent' })}
                >
                  <Text variant="bodyLg" style={{ flex: 1 }}>{l}</Text>
                  {l === value && <Icon name="check" color="primary" />}
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}
