import { router } from 'expo-router';
import { useMemo } from 'react';
import { RefreshControl, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { useCategories, useProducts } from '@/api/queries';
import { Card, Chip, ErrorState, Icon, IconButton, Loading, Screen, Text } from '@/components/ui';
import { categoryIcon } from '@/lib/categoryIcons';
import { useFilterStore } from '@/store/filters';
import { radius, spacing, useTheme } from '@/theme';

export default function CategoriesScreen() {
  const { colors } = useTheme();
  const categories = useCategories();
  const products = useProducts();
  const setCategory = useFilterStore((s) => s.setCategory);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of products.data ?? []) m.set(p.category, (m.get(p.category) ?? 0) + 1);
    return m;
  }, [products.data]);

  const all = categories.data ?? [];
  const top = all.filter((c) => !c.parentId);

  const openListing = (name: string) => {
    setCategory(name);
    router.navigate('/');
  };

  return (
    <Screen
      inTabs
      header={{ title: 'Kategoriler', back: false, right: <IconButton icon="search" accessibilityLabel="Ara" onPress={() => router.navigate('/')} /> }}
      refreshControl={<RefreshControl refreshing={categories.isRefetching} onRefresh={() => void Promise.all([categories.refetch(), products.refetch()])} tintColor={colors.primary} />}
    >
      {categories.isLoading ? (
        <Loading />
      ) : categories.isError ? (
        <ErrorState message={errorMessage(categories.error)} onRetry={() => void categories.refetch()} />
      ) : (
        top.map((c) => {
          const children = all.filter((x) => x.parentId === c.id);
          return (
            <Card key={c.id} onPress={() => router.push(`/category/${c.id}`)} style={{ gap: spacing.md }} accessibilityLabel={`${c.name}, ${counts.get(c.name) ?? 0} ürün`}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <View style={{ width: 52, height: 52, borderRadius: radius.md, backgroundColor: colors.surfaceContainerLow, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={categoryIcon(c.slug)} size={26} color="primary" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="titleLg">{c.name}</Text>
                  <Text variant="bodySm" color="onSurfaceVariant" tabular>{counts.get(c.name) ?? 0} ürün</Text>
                </View>
                <Icon name="chevron-right" color="onSurfaceVariant" />
              </View>
              {children.length > 0 && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                  {children.map((sc) => <Chip key={sc.id} label={sc.name} onPress={() => openListing(sc.name)} />)}
                </View>
              )}
            </Card>
          );
        })
      )}
    </Screen>
  );
}
