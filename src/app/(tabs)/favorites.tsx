import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, View } from 'react-native';
import { FavoriteButton } from '@/components/product/FavoriteButton';
import { ProductImage } from '@/components/product/ProductImage';
import { Button, Card, EmptyState, Header, Loading, Text } from '@/components/ui';
import { formatPrice } from '@/lib/format';
import { toast } from '@/lib/toast';
import { useCart } from '@/store/useCart';
import { useFavoriteList } from '@/store/useFavorites';
import { spacing, useTheme } from '@/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function FavoritesScreen() {
  const { colors } = useTheme();
  const { items, total, loading, refetch, refreshing, loadMore, loadingMore } = useFavoriteList();
  const { add } = useCart();

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Favorilerim" subtitle={total ? `${total} kayıtlı ürün` : undefined} back={false} />
      <FlatList
        data={items}
        keyExtractor={(p) => p.id}
        refreshControl={refetch ? <RefreshControl refreshing={refreshing} onRefresh={refetch} tintColor={colors.primary} /> : undefined}
        onEndReachedThreshold={0.5}
        onEndReached={loadMore}
        ListFooterComponent={loadingMore ? <ActivityIndicator color={colors.primary} style={{ paddingVertical: spacing.lg }} /> : undefined}
        contentContainerStyle={{ padding: spacing.page, gap: spacing.md, paddingBottom: 100, flexGrow: 1 }}
        ListEmptyComponent={loading ? <Loading /> : (
          <EmptyState icon="favorite-border" title="Favori ürününüz yok" description="Beğendiğiniz ürünlerdeki kalp simgesine dokunarak buraya ekleyebilirsiniz." actionLabel="Ürünleri Keşfet" onAction={() => router.navigate('/')} />
        )}
        renderItem={({ item }) => (
          <Card style={{ flexDirection: 'row', gap: spacing.md }}>
            <Pressable onPress={() => router.push(`/product/${item.id}`)}>
              <ProductImage uri={item.image} style={{ width: 96, height: 96 }} />
            </Pressable>
            <View style={{ flex: 1, gap: spacing.xs }}>
              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                <Text variant="titleSm" numberOfLines={2} style={{ flex: 1 }} onPress={() => router.push(`/product/${item.id}`)}>{item.name}</Text>
                <FavoriteButton product={item} />
              </View>
              <Text variant="titleMd" color="primary" tabular>{formatPrice(item.price)}</Text>
              <Button
                title={item.stock > 0 ? 'Sepete Ekle' : 'Tükendi'}
                icon="shopping-bag"
                size="md"
                variant="outline"
                disabled={item.stock <= 0}
                onPress={() => {
                  add(item);
                  toast.success('Sepete eklendi', item.name);
                }}
                style={{ marginTop: 'auto' }}
              />
            </View>
          </Card>
        )}
      />
    </SafeAreaView>
  );
}
