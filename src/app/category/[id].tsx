import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useCatalog, useCategories, useFacets } from '@/api/queries';
import { ProductCard } from '@/components/product/ProductCard';
import { Card, EmptyState, Icon, IconButton, Loading, Screen, Text } from '@/components/ui';
import { categoryIcon } from '@/lib/categoryIcons';
import { useFilterStore } from '@/store/filters';
import { radius, spacing, useTheme } from '@/theme';

/** Tasarım: alt_kategoriler */
export default function SubcategoriesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const categories = useCategories();
  const category = categories.data?.find((c) => c.id === id);
  const children = useMemo(() => (categories.data ?? []).filter((c) => c.parentId === id), [categories.data, id]);
  const facets = useFacets(category ? { category: category.name } : {});
  // yatay "Öne Çıkan" şeridi: yalnızca ilk 8 ürün
  const products = useCatalog(category ? { category: category.name, pageSize: 8 } : { pageSize: 8 });
  const featured = products.data?.pages[0]?.items ?? [];
  const setCategory = useFilterStore((s) => s.setCategory);

  const count = (name: string) =>
    name === category?.name ? (facets.data?.total ?? 0) : (facets.data?.subCategories.find((s) => s.name === name)?.count ?? 0);
  const openListing = (name: string) => {
    setCategory(name);
    router.dismissTo('/');
  };

  if (categories.isLoading) return <Screen header={{ title: '' }}><Loading /></Screen>;
  if (!category) return <Screen header={{ title: 'Kategori' }}><EmptyState icon="category" title="Kategori bulunamadı" /></Screen>;

  return (
    <Screen header={{ title: category.name, right: <IconButton icon="search" accessibilityLabel="Ara" onPress={() => openListing(category.name)} /> }}>
      {/* Tümünü gör kartı */}
      <Pressable onPress={() => openListing(category.name)} style={({ pressed }) => ({ borderRadius: radius.lg, padding: spacing.lg, backgroundColor: pressed ? colors.primaryContainer : colors.primary, flexDirection: 'row', alignItems: 'center', gap: spacing.md })}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="headlineSm" color="onPrimary">Tüm {category.name}</Text>
          <Text variant="bodyMd" color="onPrimaryContainer" tabular>
            {count(category.name)} ürün{children.length ? ` · ${children.length} alt kategori` : ''}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Text variant="labelMd" color="onPrimary">Tümünü Gör</Text>
          <Icon name="chevron-right" color="onPrimary" />
        </View>
      </Pressable>

      {children.length > 0 && (
        <>
          <Text variant="titleLg" style={{ marginTop: spacing.sm }}>Alt Kategoriler</Text>
          {children.map((c) => (
            <Card key={c.id} onPress={() => openListing(c.name)} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.surfaceContainerLow, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={categoryIcon(c.slug)} size={22} color="primary" />
              </View>
              <Text variant="titleMd" style={{ flex: 1 }}>{c.name}</Text>
              <Text variant="labelMd" color="onSurfaceVariant" tabular>{count(c.name)}</Text>
              <Icon name="chevron-right" color="onSurfaceVariant" />
            </Card>
          ))}
        </>
      )}

      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: spacing.sm }}>
        <Text variant="titleLg">Öne Çıkan {category.name}</Text>
        <Pressable onPress={() => openListing(category.name)} hitSlop={8}>
          <Text variant="labelMd" color="primary">Tümü</Text>
        </Pressable>
      </View>
      {products.isLoading ? (
        <Loading />
      ) : (
        <FlatList
          horizontal
          data={featured}
          keyExtractor={(p) => p.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: spacing.md }}
          style={{ marginHorizontal: -spacing.page }}
          ListHeaderComponent={<View style={{ width: spacing.page - spacing.md }} />}
          ListFooterComponent={<View style={{ width: spacing.page - spacing.md }} />}
          ListEmptyComponent={<Text color="onSurfaceVariant" style={{ paddingHorizontal: spacing.md }}>Bu kategoride henüz ürün yok.</Text>}
          renderItem={({ item }) => <View style={{ width: 168 }}><ProductCard product={item} /></View>}
        />
      )}
    </Screen>
  );
}
