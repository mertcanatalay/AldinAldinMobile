import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCatalogCount, useFacets } from '@/api/queries';
import { Button, Chip, Divider, Icon, IconButton, Text } from '@/components/ui';
import { toCatalogParams, emptyFilters, PRICE_LABELS, SORT_LABELS, useFilterStore, type Filters, type PriceRange, type SortKey } from '@/store/filters';
import { radius, spacing, useTheme } from '@/theme';

/** Tasarım: filtrele_ve_s_rala (alttan açılan sayfa) */
export default function FilterScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { category, search, filters, setFilters } = useFilterStore();
  const [draft, setDraft] = useState<Filters>(filters);

  // markalar ve önizleme sayısı sunucudan: mevcut kategori / arama kapsamında
  const scope = { category: category === 'Tümü' ? undefined : category, search: search.trim() || undefined };
  const facets = useFacets(scope);
  const brands = useMemo(() => {
    const names = (facets.data?.brands ?? []).map((b) => b.name);
    // seçili marka bu kapsamda kalmasa da listede kalır (kaldırılabilsin)
    return [...names, ...draft.brands.filter((b) => !names.includes(b))];
  }, [facets.data, draft.brands]);
  const countQuery = useCatalogCount(toCatalogParams(category, search, draft));
  const count = countQuery.data;

  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const section = (title: string) => <Text variant="titleMd" style={{ marginTop: spacing.sm }}>{title}</Text>;

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.page, paddingTop: spacing.xl }}>
        <IconButton icon="close" accessibilityLabel="Kapat" variant="plain" onPress={() => router.back()} />
        <Text variant="titleLg">Filtrele ve Sırala</Text>
        <Pressable onPress={() => setDraft(emptyFilters)} hitSlop={8}>
          <Text variant="labelLg" color="primary">Temizle</Text>
        </Pressable>
      </View>
      <Divider />

      <ScrollView contentContainerStyle={{ padding: spacing.page, gap: spacing.md }}>
        {section('Sıralama')}
        <View style={{ borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth * 2, borderColor: colors.outlineVariant, backgroundColor: colors.surfaceContainerLowest, overflow: 'hidden' }}>
          {(Object.keys(SORT_LABELS) as SortKey[]).map((k, i) => (
            <Pressable
              key={k}
              accessibilityRole="radio"
              accessibilityState={{ checked: draft.sort === k }}
              onPress={() => set('sort', k)}
              style={{ flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderTopWidth: i ? StyleSheet.hairlineWidth * 2 : 0, borderTopColor: colors.outlineVariant }}
            >
              <Text variant="bodyLg" style={{ flex: 1 }}>{SORT_LABELS[k]}</Text>
              <Icon name={draft.sort === k ? 'radio-button-checked' : 'radio-button-unchecked'} color={draft.sort === k ? 'primary' : 'outline'} />
            </Pressable>
          ))}
        </View>

        {section('Fiyat Aralığı')}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {(Object.keys(PRICE_LABELS) as Exclude<PriceRange, 'all'>[]).map((k) => (
            <Chip key={k} label={PRICE_LABELS[k]} selected={draft.price === k} onPress={() => set('price', draft.price === k ? 'all' : k)} />
          ))}
        </View>

        {brands.length > 0 && (
          <>
            {section('Marka')}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {brands.map((b) => {
                const on = draft.brands.includes(b);
                return <Chip key={b} label={b} selected={on} icon={on ? 'check' : undefined} onPress={() => set('brands', on ? draft.brands.filter((x) => x !== b) : [...draft.brands, b])} />;
              })}
            </View>
          </>
        )}

        <Divider spacing={spacing.sm} />
        {[
          { key: 'freeShipping' as const, label: 'Yalnızca Ücretsiz Kargo' },
          { key: 'inStock' as const, label: 'Sadece Stokta Olanlar' },
        ].map((o) => (
          <View key={o.key} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="bodyLg">{o.label}</Text>
            <Switch
              value={draft[o.key]}
              onValueChange={(v) => set(o.key, v)}
              trackColor={{ true: colors.primary, false: colors.surfaceContainerHighest }}
              thumbColor={colors.surfaceContainerLowest}
            />
          </View>
        ))}
      </ScrollView>

      <View style={{ padding: spacing.page, paddingBottom: Math.max(insets.bottom, spacing.md), borderTopWidth: StyleSheet.hairlineWidth * 2, borderTopColor: colors.outlineVariant, backgroundColor: colors.surfaceContainerLowest }}>
        <Button
          title={count === undefined ? 'Ürünleri Göster' : `Ürünleri Göster (${count})`}
          onPress={() => {
            setFilters(draft);
            router.back();
          }}
        />
      </View>
    </View>
  );
}
