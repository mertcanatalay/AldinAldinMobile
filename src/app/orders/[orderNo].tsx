import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams } from 'expo-router';
import { RefreshControl, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { useOrder } from '@/api/queries';
import { ProductImage } from '@/components/product/ProductImage';
import { RequireAuth } from '@/components/RequireAuth';
import { Button, Card, ErrorState, Icon, Loading, OrderStatusBadge, Screen, SummaryRow, Text } from '@/components/ui';
import { formatDateTime, formatPrice, formatRelativeDay } from '@/lib/format';
import { toast } from '@/lib/toast';
import { radius, spacing, useTheme } from '@/theme';

/** Tasarım: kargo_takip */
function Content() {
  const { orderNo } = useLocalSearchParams<{ orderNo: string }>();
  const { colors } = useTheme();
  const order = useOrder(orderNo);
  const o = order.data;

  if (order.isLoading) return <Screen header={{ title: 'Kargo Takibi' }}><Loading /></Screen>;
  if (!o) return <Screen header={{ title: 'Kargo Takibi' }}><ErrorState message={errorMessage(order.error)} onRetry={() => void order.refetch()} /></Screen>;

  // en yeni hareket en üstte
  const events = [...o.trackingEvents].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  // her satıcı paketi kendi kargosuyla gelir
  const multi = (o.shipments?.length ?? 0) > 1;
  const trackings = o.shipments?.length
    ? o.shipments.filter((sh) => sh.trackingNo).map((sh) => ({ key: sh.id, company: sh.cargoCompany, no: sh.trackingNo!, seller: multi ? sh.sellerName : null }))
    : o.trackingNo ? [{ key: 'order', company: o.cargoCompany, no: o.trackingNo, seller: null }] : [];
  const waiting = (o.shipments ?? []).filter((sh) => sh.status === 'Hazırlanıyor').length;

  return (
    <Screen
      header={{ title: 'Kargo Takibi', subtitle: `#${o.orderNo}` }}
      refreshControl={<RefreshControl refreshing={order.isRefetching} onRefresh={() => void order.refetch()} tintColor={colors.primary} />}
    >
      <View style={{ borderRadius: radius.lg, padding: spacing.lg, backgroundColor: colors.primary, gap: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <View style={{ gap: 2 }}>
            <Text variant="bodySm" color="onPrimaryContainer">{o.status === 'Teslim Edildi' ? 'Teslim Tarihi' : 'Tahmini Teslimat'}</Text>
            <Text variant="headlineSm" color="onPrimary">
              {formatRelativeDay(o.status === 'Teslim Edildi' ? o.deliveredAt : o.estimatedDelivery) || '—'}
            </Text>
          </View>
          <OrderStatusBadge status={o.status} />
        </View>
        {trackings.length > 0 ? (
          trackings.map((t) => (
            <View key={t.key} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.primaryContainer }}>
              <Icon name="local-shipping" color="onPrimary" />
              <View style={{ flex: 1 }}>
                <Text variant="bodySm" color="onPrimaryContainer">{[t.seller, t.company ?? 'Kargo'].filter(Boolean).join(' · ')}</Text>
                <Text variant="titleSm" color="onPrimary" tabular>{t.no}</Text>
              </View>
              <Button
                title="Kopyala"
                icon="content-copy"
                size="md"
                variant="outline"
                fullWidth={false}
                onPress={() => {
                  void Clipboard.setStringAsync(t.no);
                  toast.success('Takip numarası kopyalandı');
                }}
              />
            </View>
          ))
        ) : (
          <Text variant="bodyMd" color="onPrimaryContainer">Kargo takip numarası siparişiniz kargoya verildiğinde burada görünecek.</Text>
        )}
        {waiting > 0 && trackings.length > 0 && (
          <Text variant="bodySm" color="onPrimaryContainer">{waiting} paket henüz kargoya verilmedi.</Text>
        )}
      </View>

      <Text variant="titleLg" style={{ marginTop: spacing.sm }}>Gönderi Hareketleri</Text>
      <Card>
        {events.length === 0 ? (
          <Text color="onSurfaceVariant">Henüz hareket yok.</Text>
        ) : (
          events.map((e, i) => {
            const latest = i === 0;
            const last = i === events.length - 1;
            return (
              <View key={`${e.title}-${e.date}`} style={{ flexDirection: 'row', gap: spacing.md }}>
                <View style={{ alignItems: 'center' }}>
                  <View style={{ width: 24, height: 24, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: latest ? colors.primary : colors.surfaceContainerHigh }}>
                    <Icon name={latest ? 'local-shipping' : 'check'} size={14} color={latest ? 'onPrimary' : 'primary'} />
                  </View>
                  {!last && <View style={{ width: 2, flex: 1, minHeight: 28, backgroundColor: colors.outlineVariant }} />}
                </View>
                <View style={{ flex: 1, paddingBottom: last ? 0 : spacing.lg, gap: 2 }}>
                  <Text variant="titleSm" color={latest ? 'primary' : 'onSurface'}>{e.title}</Text>
                  <Text variant="bodySm" color="onSurfaceVariant">{e.location}</Text>
                  <Text variant="bodySm" color="outline" tabular>{formatDateTime(e.date)}</Text>
                </View>
              </View>
            );
          })
        )}
      </Card>

      <Card style={{ gap: spacing.xs }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Icon name="location-on" color="primary" />
          <Text variant="titleSm">Teslimat Adresi</Text>
        </View>
        <Text variant="bodyMd">{o.customerName}</Text>
        <Text variant="bodyMd" color="onSurfaceVariant">{o.address}</Text>
      </Card>

      <Card style={{ gap: spacing.md }}>
        <Text variant="titleMd">Ürünler</Text>
        {o.items.map((i) => (
          <View key={i.listingId ?? i.productId} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <ProductImage uri={i.image} style={{ width: 48, height: 48 }} />
            <Text variant="bodyMd" numberOfLines={2} style={{ flex: 1 }}>{i.name} × {i.quantity}</Text>
            <Text variant="titleSm" tabular>{formatPrice(i.unitPrice * i.quantity)}</Text>
          </View>
        ))}
        <SummaryRow label="Toplam" value={formatPrice(o.total)} strong />
      </Card>
    </Screen>
  );
}

export default function OrderTrackingScreen() {
  return <RequireAuth><Content /></RequireAuth>;
}
