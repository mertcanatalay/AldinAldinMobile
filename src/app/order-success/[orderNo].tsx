import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { useOrder } from '@/api/queries';
import { ProductImage } from '@/components/product/ProductImage';
import { RequireAuth } from '@/components/RequireAuth';
import { Button, Card, Divider, Icon, Loading, Screen, SummaryRow, Text } from '@/components/ui';
import { formatDate, formatPrice } from '@/lib/format';
import { radius, spacing, useTheme } from '@/theme';

function Content() {
  const { orderNo } = useLocalSearchParams<{ orderNo: string }>();
  const { colors } = useTheme();
  const order = useOrder(orderNo);
  const o = order.data;

  return (
    <Screen
      header={false}
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button title="Siparişlerime Git" onPress={() => router.replace('/orders')} />
          <Button title="Alışverişe Devam Et" variant="ghost" onPress={() => router.dismissTo('/')} />
        </View>
      }
      contentStyle={{ paddingTop: spacing.section }}
    >
      <View style={{ alignItems: 'center', gap: spacing.md }}>
        <View style={{ width: 88, height: 88, borderRadius: radius.full, backgroundColor: colors.successContainer, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="check-circle" size={52} color="success" />
        </View>
        <Text variant="displayLg" center>Siparişiniz alındı!</Text>
        <Text variant="bodyLg" color="onSurfaceVariant" center>
          Siparişiniz hazırlanıyor. Kargo takip bilgilerini e-posta ve uygulama üzerinden paylaşacağız.
        </Text>
      </View>

      <Card style={{ flexDirection: 'row' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodySm" color="onSurfaceVariant">Sipariş Numarası</Text>
          <Text variant="titleMd" tabular>#{orderNo}</Text>
        </View>
        <View style={{ width: 1, backgroundColor: colors.outlineVariant, marginHorizontal: spacing.md }} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodySm" color="onSurfaceVariant">Tahmini Teslimat</Text>
          <Text variant="titleMd">{o?.estimatedDelivery ? formatDate(o.estimatedDelivery) : '1–2 iş günü'}</Text>
        </View>
      </Card>

      {order.isLoading ? (
        <Loading />
      ) : o ? (
        <>
          <Card style={{ gap: spacing.xs }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Icon name="location-on" color="primary" />
              <Text variant="titleSm">Teslimat Adresi</Text>
            </View>
            <Text variant="bodyMd">{o.customerName}</Text>
            <Text variant="bodyMd" color="onSurfaceVariant">{o.address}</Text>
          </Card>
          <Card style={{ gap: spacing.md }}>
            <Text variant="titleMd">Sipariş Özeti</Text>
            {o.items.map((i) => (
              <View key={i.listingId ?? i.productId} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <ProductImage uri={i.image} style={{ width: 56, height: 56 }} />
                <View style={{ flex: 1 }}>
                  <Text variant="titleSm" numberOfLines={2}>{i.name}</Text>
                  <Text variant="bodySm" color="onSurfaceVariant">{i.quantity} adet</Text>
                </View>
                <Text variant="titleSm" tabular>{formatPrice(i.unitPrice * i.quantity)}</Text>
              </View>
            ))}
            <Divider />
            <SummaryRow label="Ödenen Toplam" value={formatPrice(o.total)} strong />
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

export default function OrderSuccessScreen() {
  return <RequireAuth><Content /></RequireAuth>;
}
