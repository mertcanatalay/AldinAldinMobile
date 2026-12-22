import { router } from 'expo-router';
import { useDeferredValue, useMemo } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { useCategories, useProducts } from '@/api/queries';
import { ProductCard } from '@/components/product/ProductCard';
import { Chip, EmptyState, ErrorState, Icon, IconButton, Input, Loading, Text } from '@/components/ui';
import { useCartCount } from '@/store/useCart';
import { activeFilterCount, applyFilters, useFilterStore } from '@/store/filters';
import { radius, spacing, useTheme } from '@/theme';

export default function DiscoverScreen() {
  const { colors } = useTheme();
  const cartCount = useCartCount();
  const { category, setCategory, search, setSearch, filters } = useFilterStore();
  const deferredSearch = useDeferredValue(search.trim());

  const categories = useCategories();
  const topCategories = useMemo(() => ['Tümü', ...(categories.data ?? []).filter((c) => !c.parentId).map((c) => c.name)], [categories.data]);

  const products = useProducts({ category: category === 'Tümü' ? undefined : category, search: deferredSearch || undefined });
  const visible = useMemo(() => applyFilters(products.data ?? [], filters), [products.data, filters]);
  const filterCount = activeFilterCount(filters);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.surface }}>
      {/* Sabit üst alan: logo, arama, kategori çipleri */}
      <View style={{ paddingHorizontal: spacing.page, paddingVertical: spacing.md, gap: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth * 2, borderBottomColor: colors.outlineVariant }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <View style={{ width: 36, height: 36, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="shopping-bag" color="onPrimary" />
            </View>
            <Text variant="titleLg">AldinAldin</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <IconButton icon="shopping-cart" accessibilityLabel="Sepetim" badge={cartCount} onPress={() => router.navigate('/cart')} />
            <IconButton icon="person-outline" accessibilityLabel="Hesabım" onPress={() => router.navigate('/account')} />
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Input
              icon="search"
              placeholder="Ürün veya kategori ara..."
              value={search}
              onChangeText={setSearch}
              returnKeyType="search"
              autoCorrect={false}
              clearButtonMode="while-editing"
              style={{ paddingVertical: 10 }}
            />
          </View>
          <IconButton icon="tune" accessibilityLabel="Sırala ve filtrele" size={48} badge={filterCount} onPress={() => router.push('/filter')} />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
          {topCategories.map((c) => (
            <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </ScrollView>
      </View>

      {products.isLoading ? (
        <Loading />
      ) : products.isError ? (
        <ErrorState message={errorMessage(products.error)} onRetry={() => void products.refetch()} />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={{ gap: spacing.md }}
          contentContainerStyle={{ padding: spacing.page, gap: spacing.md, paddingBottom: 100, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={products.isRefetching} onRefresh={() => void products.refetch()} tintColor={colors.primary} />}
          ListHeaderComponent={
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <Text variant="headlineSm">{deferredSearch ? `"${deferredSearch}" için sonuçlar` : category === 'Tümü' ? 'Öne Çıkan Ürünler' : category}</Text>
              <Text variant="bodyMd" color="onSurfaceVariant" tabular>{visible.length} ürün</Text>
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon="search-off"
              title="Ürün bulunamadı"
              description="Aramanızı veya filtrelerinizi değiştirerek tekrar deneyin."
              actionLabel={filterCount ? 'Filtreleri Düzenle' : undefined}
              onAction={() => router.push('/filter')}
            />
          }
          renderItem={({ item, index }) => (
            // tek kalan son ürün tam genişliğe yayılmasın
            <View style={{ flex: 1, maxWidth: visible.length % 2 === 1 && index === visible.length - 1 ? '48.5%' : undefined }}>
              <ProductCard product={item} />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
