import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { ProductImage } from '@/components/product/ProductImage';
import { Button, Card, Divider, EmptyState, Icon, QuantityStepper, Screen, SummaryRow, Text } from '@/components/ui';
import { formatPrice } from '@/lib/format';
import { useAuthStore } from '@/store/auth';
import { cartTotals, FREE_SHIPPING_LIMIT } from '@/store/cart';
import { useCart } from '@/store/useCart';
import { radius, spacing, useTheme } from '@/theme';

export default function CartScreen() {
  const { colors } = useTheme();
  const { items, setQuantity, remove } = useCart();
  const authed = useAuthStore((s) => s.status === 'authenticated');
  const t = cartTotals(items);
  const remaining = FREE_SHIPPING_LIMIT - t.subTotal;

  const checkout = () => (authed ? router.push('/checkout') : router.push({ pathname: '/login', params: { redirect: '/checkout' } }));

  if (items.length === 0)
    return (
      <Screen inTabs scroll={false} header={{ title: 'Sepetim', back: false }}>
        <EmptyState icon="shopping-bag" title="Sepetiniz boş" description="Beğendiğiniz ürünleri sepete ekleyerek alışverişe başlayın." actionLabel="Alışverişe Başla" onAction={() => router.navigate('/')} />
      </Screen>
    );

  return (
    <Screen
      inTabs
      header={{ title: 'Sepetim', subtitle: `${t.count} ürün seçili`, back: false }}
      footer={<Button title="Siparişi Tamamla" trailing={formatPrice(t.total)} iconRight="arrow-forward" onPress={checkout} />}
      contentStyle={{ paddingBottom: spacing.md }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: t.standardFee === 0 ? colors.successContainer : colors.surfaceContainerLow }}>
        <Icon name="local-shipping" color={t.standardFee === 0 ? 'success' : 'primary'} />
        <Text variant="bodyMd" style={{ flex: 1 }}>
          {t.standardFee === 0 ? (
            <>
              <Text variant="bodyMd" style={{ fontFamily: 'SourceSans3_600SemiBold' }}>{FREE_SHIPPING_LIMIT} ₺ üzeri ücretsiz kargo</Text> avantajından yararlanıyorsunuz.
            </>
          ) : (
            <>Ücretsiz kargo için <Text variant="bodyMd" tabular style={{ fontFamily: 'SourceSans3_600SemiBold' }}>{formatPrice(remaining)}</Text> daha ekleyin.</>
          )}
        </Text>
      </View>

      {items.map((i) => (
        <Card key={i.key} style={{ flexDirection: 'row', gap: spacing.md }}>
          <Pressable onPress={() => router.push(`/product/${i.product.id}`)}>
            <ProductImage uri={i.product.image} style={{ width: 88, height: 88 }} />
          </Pressable>
          <View style={{ flex: 1, gap: spacing.xs }}>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Text variant="titleSm" numberOfLines={2} style={{ flex: 1 }}>{i.product.name}</Text>
              <Pressable accessibilityLabel={`${i.product.name} ürününü sil`} hitSlop={8} onPress={() => remove(i.key)}>
                <Icon name="delete-outline" color="onSurfaceVariant" />
              </Pressable>
            </View>
            {i.color && <Text variant="bodySm" color="onSurfaceVariant">{i.color}</Text>}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
              <Text variant="titleMd" color="primary" tabular>{formatPrice(i.product.price * i.quantity)}</Text>
              <QuantityStepper size="sm" value={i.quantity} max={Math.min(i.product.stock || 99, 99)} onChange={(q) => setQuantity(i.key, q)} />
            </View>
          </View>
        </Card>
      ))}

      <Card style={{ gap: spacing.sm }}>
        <Text variant="titleMd">Sipariş Özeti</Text>
        <SummaryRow label="Ara Toplam" value={formatPrice(t.subTotal)} />
        <SummaryRow label="Kargo" value={t.shippingFee === 0 ? 'Ücretsiz' : formatPrice(t.shippingFee)} accent={t.shippingFee === 0} />
        <Divider spacing={spacing.xs} />
        <SummaryRow label="Toplam" value={formatPrice(t.total)} strong />
      </Card>
    </Screen>
  );
}
