import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { useOrderCounts, useOrders } from '@/api/queries';
import type { Order } from '@/api/types';
import { ProductImage } from '@/components/product/ProductImage';
import { RequireAuth } from '@/components/RequireAuth';
import { Button, Card, Chip, Divider, EmptyState, ErrorState, Header, Loading, OrderStatusBadge, Text } from '@/components/ui';
import { formatDate, formatPrice, formatRelativeDay } from '@/lib/format';
import { toast } from '@/lib/toast';
import { useCart } from '@/store/useCart';
import { catalogApi } from '@/api/endpoints';
import { withOffer } from '@/lib/offers';
import { spacing, useTheme } from '@/theme';

type Filter = 'all' | 'active' | 'delivered';
const STATUS_PARAM: Record<Filter, string | undefined> = { all: undefined, active: 'Devam Eden', delivered: 'Teslim Edildi' };

function OrderCard({ order }: { order: Order }) {
  const { addMany } = useCart();
  const first = order.items[0];
  const extra = order.items.length - 1;
  const active = order.status === 'Hazırlanıyor' || order.status === 'Kargoda';

  const reorder = async () => {
    try {
      // güncel fiyat / stok için ürünleri API'den al
      // önceki satıcının teklifi hâlâ satıştaysa ondan, değilse öne çıkan tekliften
      const products = await Promise.all(order.items.map((i) => catalogApi.product(i.productId).then((p) => {
        const same = p.offers?.find((o) => o.listingId === i.listingId && o.stock > 0);
        return { p: same ? withOffer(p, same) : p, q: i.quantity };
      }).catch(() => null)));
      const available = products.filter((x): x is NonNullable<typeof x> => !!x && x.p.stock > 0);
      void addMany(available.map(({ p, q }) => ({ product: p, quantity: Math.min(q, p.stock) })));
      if (available.length === 0) return toast.error('Ürünler artık satışta değil');
      toast.success('Sepete eklendi', `${available.length} ürün sepetinizde`);
      router.navigate('/cart');
    } catch {
      toast.error('Ürünler sepete eklenemedi');
    }
  };

  return (
    <Card onPress={() => router.push(`/orders/${order.orderNo}`)} style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Text variant="titleSm" tabular>Sipariş #{order.orderNo}</Text>
          <Text variant="bodySm" color="onSurfaceVariant">{formatDate(order.date)}</Text>
        </View>
        <OrderStatusBadge status={order.status} />
      </View>
      {first && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <ProductImage uri={first.image} style={{ width: 64, height: 64 }} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="titleSm" numberOfLines={1}>{first.name}</Text>
            <Text variant="bodySm" color="onSurfaceVariant">{extra > 0 ? `+${extra} ürün` : `${first.quantity} ürün`}</Text>
            <Text variant="bodySm" color="onSurfaceVariant">
              {order.status === 'Teslim Edildi'
                ? `${formatDate(order.deliveredAt)} tarihinde teslim edildi`
                : order.status === 'İptal'
                  ? 'Sipariş iptal edildi'
                  : `Tahmini teslimat: ${formatRelativeDay(order.estimatedDelivery) || '-'}`}
            </Text>
          </View>
        </View>
      )}
      <Divider />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
        <Text variant="titleMd" color="primary" tabular>{formatPrice(order.total)}</Text>
        {active ? (
          <Button title="Kargoyu Takip Et" icon="local-shipping" size="md" fullWidth={false} onPress={() => router.push(`/orders/${order.orderNo}`)} />
        ) : order.status === 'Teslim Edildi' ? (
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button title="Değerlendir" icon="star" size="md" variant="outline" fullWidth={false} onPress={() => router.push(`/orders/${order.orderNo}`)} />
            <Button title="Tekrar Al" icon="replay" size="md" variant="outline" fullWidth={false} onPress={() => void reorder()} />
          </View>
        ) : null}
      </View>
    </Card>
  );
}

function Content() {
  const { colors } = useTheme();
  const [filter, setFilter] = useState<Filter>('all');
  // durum filtresi ve sayfalama sunucuda; kaydırdıkça sonraki sayfa
  const orders = useOrders(STATUS_PARAM[filter]);
  const counts = useOrderCounts().data ?? {};
  const list = useMemo(() => orders.data?.pages.flatMap((p) => p.items) ?? [], [orders.data]);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Sipariş Geçmişi" />
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: spacing.page, paddingVertical: spacing.md }}>
          <Chip label={`Tümü (${counts['Tümü'] ?? 0})`} selected={filter === 'all'} onPress={() => setFilter('all')} />
          <Chip label={`Devam Eden (${counts['Devam Eden'] ?? 0})`} selected={filter === 'active'} onPress={() => setFilter('active')} />
          <Chip label={`Teslim Edildi (${counts['Teslim Edildi'] ?? 0})`} selected={filter === 'delivered'} onPress={() => setFilter('delivered')} />
        </ScrollView>
      </View>
      {orders.isLoading ? (
        <Loading />
      ) : orders.isError ? (
        <ErrorState message={errorMessage(orders.error)} onRetry={() => void orders.refetch()} />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(o) => o.orderNo}
          contentContainerStyle={{ paddingHorizontal: spacing.page, paddingBottom: spacing.section, gap: spacing.md, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={orders.isRefetching && !orders.isFetchingNextPage} onRefresh={() => void orders.refetch()} tintColor={colors.primary} />}
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            if (orders.hasNextPage && !orders.isFetchingNextPage) void orders.fetchNextPage();
          }}
          ListFooterComponent={orders.isFetchingNextPage ? <ActivityIndicator color={colors.primary} style={{ paddingVertical: spacing.lg }} /> : undefined}
          ListEmptyComponent={<EmptyState icon="inventory-2" title="Sipariş bulunamadı" description={filter === 'all' ? 'Henüz sipariş vermediniz.' : 'Bu filtreye uyan sipariş yok.'} actionLabel="Alışverişe Başla" onAction={() => router.dismissTo('/')} />}
          renderItem={({ item }) => <OrderCard order={item} />}
        />
      )}
    </SafeAreaView>
  );
}

export default function OrdersScreen() {
  return <RequireAuth><Content /></RequireAuth>;
}

