import { router } from 'expo-router';
import { RefreshControl, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { useReturns } from '@/api/queries';
import type { ReturnStatus } from '@/api/types';
import { ProductImage } from '@/components/product/ProductImage';
import { RequireAuth } from '@/components/RequireAuth';
import { Button, Badge, Card, EmptyState, ErrorState, Loading, Screen, Text } from '@/components/ui';
import { formatDateTime, formatPrice } from '@/lib/format';
import { spacing, useTheme } from '@/theme';

const STATUS: Record<ReturnStatus, { tone: 'accent' | 'primary' | 'error' | 'success'; hint: string }> = {
  'Talep Alındı': { tone: 'accent', hint: 'Satıcı talebinizi inceliyor.' },
  Onaylandı: { tone: 'primary', hint: 'Onaylandı. Ürünü kargoya verebilirsiniz; ücret ürün satıcıya ulaşınca iade edilir.' },
  Reddedildi: { tone: 'error', hint: 'Satıcı talebi reddetti.' },
  'İade Edildi': { tone: 'success', hint: 'Ücret iadeniz yapıldı.' },
};

/** Alıcının iade talepleri (web: Hesabım > İadelerim) */
function Content() {
  const { colors } = useTheme();
  const returns = useReturns();

  if (returns.isLoading) return <Screen header={{ title: 'İadelerim' }}><Loading /></Screen>;
  if (returns.isError)
    return <Screen header={{ title: 'İadelerim' }}><ErrorState message={errorMessage(returns.error)} onRetry={() => void returns.refetch()} /></Screen>;

  // sunucudan en yeni önce, sayfa sayfa
  const list = returns.data?.pages.flatMap((p) => p.items) ?? [];
  const total = returns.data?.pages[0]?.total ?? 0;

  return (
    <Screen
      header={{ title: 'İadelerim' }}
      refreshControl={<RefreshControl refreshing={returns.isRefetching} onRefresh={() => void returns.refetch()} tintColor={colors.primary} />}
    >
      {list.length === 0 ? (
        <EmptyState
          icon="assignment-return"
          title="İade talebiniz yok"
          description="Teslim aldığınız ürünler için sipariş detayından iade talebi oluşturabilirsiniz."
          actionLabel="Siparişlerime Git"
          onAction={() => router.push('/orders')}
        />
      ) : (
        list.map((r) => (
          <Card key={r.id} onPress={() => router.push(`/orders/${r.orderNo}`)} style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <ProductImage uri={r.image} style={{ width: 56, height: 56 }} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="titleSm" numberOfLines={2}>{r.productName}</Text>
                <Text variant="bodySm" color="onSurfaceVariant">#{r.orderNo} · {formatDateTime(r.createdAt)}</Text>
              </View>
              <Badge label={r.status} tone={STATUS[r.status]?.tone ?? 'neutral'} />
            </View>
            <Text variant="bodyMd">
              {r.reason} · <Text variant="labelMd" tabular>{formatPrice(r.amount)}</Text>
            </Text>
            {!!r.note && <Text variant="bodySm" color="onSurfaceVariant" numberOfLines={3}>“{r.note}”</Text>}
            <Text variant="bodySm" color="onSurfaceVariant">{STATUS[r.status]?.hint}</Text>
          </Card>
        ))
      )}
      {returns.hasNextPage && (
        <Button
          title={`Daha Fazla Göster (${total - list.length})`}
          variant="outline"
          size="md"
          loading={returns.isFetchingNextPage}
          onPress={() => void returns.fetchNextPage()}
        />
      )}
    </Screen>
  );
}

export default function ReturnsScreen() {
  return <RequireAuth><Content /></RequireAuth>;
}
