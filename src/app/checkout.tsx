import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { cardApi, orderApi } from '@/api/endpoints';
import { queryKeys, useAddresses, useCards } from '@/api/queries';
import type { ShippingOption } from '@/api/types';
import { RequireAuth } from '@/components/RequireAuth';
import { Badge, Button, Card, Divider, EmptyState, Icon, Input, Loading, Screen, SummaryRow, Text, type IconName } from '@/components/ui';
import { formatPhone, formatPrice } from '@/lib/format';
import { toast } from '@/lib/toast';
import { cartTotals, listingIdOf, SAME_DAY_FEE } from '@/store/cart';
import { useCart } from '@/store/useCart';
import { radius, spacing, useTheme } from '@/theme';

function SectionTitle({ icon, title, action }: { icon: IconName; title: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm }}>
      <Icon name={icon} color="primary" />
      <Text variant="titleMd" style={{ flex: 1 }}>{title}</Text>
      {action && <Text variant="labelMd" color="primary" onPress={action.onPress}>{action.label}</Text>}
    </View>
  );
}

function Radio({ selected }: { selected: boolean }) {
  return <Icon name={selected ? 'radio-button-checked' : 'radio-button-unchecked'} color={selected ? 'primary' : 'outline'} />;
}

// Kart numarası alanı: 4'lü gruplar
const groupCard = (v: string) => v.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');
const formatExpiry = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

function CheckoutContent() {
  const { colors } = useTheme();
  const qc = useQueryClient();
  const { items, clear } = useCart();
  const addresses = useAddresses();
  const cards = useCards();

  const [pickedAddressId, setAddressId] = useState<string>();
  const [shipping, setShipping] = useState<ShippingOption>('standard');
  const [pickedCardId, setCardId] = useState<string | 'new'>();
  const [card, setCard] = useState({ holder: '', number: '', expiry: '', cvc: '' });

  // kullanıcı seçmediyse varsayılan adres / kart (silinmiş bir seçim de varsayılana döner)
  const addressId = addresses.data?.some((a) => a.id === pickedAddressId)
    ? pickedAddressId
    : (addresses.data?.find((a) => a.isDefault) ?? addresses.data?.[0])?.id;
  const cardId: string | undefined = pickedCardId === 'new' || cards.data?.some((c) => c.id === pickedCardId)
    ? pickedCardId
    : cards.data ? (cards.data.find((c) => c.isDefault) ?? cards.data[0])?.id ?? 'new' : undefined;

  const t = cartTotals(items, shipping);
  const address = addresses.data?.find((a) => a.id === addressId);

  const placeOrder = useMutation({
    mutationFn: async () => {
      // Yeni kart: API'ye kaydedilir (numara saklanmaz, yalnızca son 4 hane). Ödeme altyapısı bağlandığında burada tahsilat yapılır.
      if (cardId === 'new') await cardApi.add({ ...card, number: card.number.replace(/\s/g, '') });
      return orderApi.create({ addressId: addressId!, shipping, items: items.map((i) => ({ listingId: listingIdOf(i.product), quantity: i.quantity, color: i.color })) });
    },
    onSuccess: ({ orderNo }) => {
      clear();
      void qc.invalidateQueries({ queryKey: queryKeys.orders });
      void qc.invalidateQueries({ queryKey: queryKeys.cards });
      router.replace(`/order-success/${orderNo}`);
    },
    onError: (e) => toast.error('Sipariş oluşturulamadı', errorMessage(e)),
  });

  if (items.length === 0 && !placeOrder.isSuccess)
    return (
      <Screen scroll={false} header={{ title: 'Ödeme' }}>
        <EmptyState icon="shopping-bag" title="Sepetiniz boş" actionLabel="Alışverişe Başla" onAction={() => router.dismissTo('/')} />
      </Screen>
    );

  const cardValid = cardId !== 'new' || (card.holder.trim().length > 2 && card.number.replace(/\D/g, '').length >= 15 && /^\d{2}\/\d{2}$/.test(card.expiry) && /^\d{3,4}$/.test(card.cvc));
  const canSubmit = !!addressId && !!cardId && cardValid;

  return (
    <Screen
      header={{ title: 'Ödeme', right: <Badge label="Güvenli" tone="success" icon="verified-user" /> }}
      footer={<Button title="Ödemeyi Onayla" icon="lock" trailing={formatPrice(t.total)} loading={placeOrder.isPending} disabled={!canSubmit} onPress={() => placeOrder.mutate()} />}
    >
      {/* Teslimat adresi */}
      <SectionTitle icon="location-on" title="Teslimat Adresi" action={{ label: addresses.data?.length ? 'Değiştir' : 'Ekle', onPress: () => router.push('/addresses') }} />
      {addresses.isLoading ? (
        <Loading />
      ) : !addresses.data?.length ? (
        <Card onPress={() => router.push('/addresses')} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Icon name="add-location-alt" color="primary" />
          <Text variant="titleSm" color="primary" style={{ flex: 1 }}>Teslimat adresi ekleyin</Text>
          <Icon name="chevron-right" color="onSurfaceVariant" />
        </Card>
      ) : (
        addresses.data.map((a) => (
          <Card key={a.id} selected={a.id === addressId} onPress={() => setAddressId(a.id)} style={{ flexDirection: 'row', gap: spacing.md }}>
            <Radio selected={a.id === addressId} />
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <Text variant="titleSm">{a.fullName}</Text>
                <Badge label={a.title || a.type} />
              </View>
              <Text variant="bodyMd" color="onSurfaceVariant">{a.line}, {a.district} / {a.city}</Text>
              <Text variant="bodySm" color="onSurfaceVariant">{formatPhone(a.phone)}</Text>
            </View>
          </Card>
        ))
      )}

      {/* Teslimat seçeneği */}
      <SectionTitle icon="local-shipping" title="Teslimat Seçeneği" />
      {([
        { key: 'standard', title: 'Standart Kargo', desc: '1–2 iş günü içinde teslimat', fee: t.standardFee },
        { key: 'sameDay', title: 'Hızlı Kurye', desc: 'Bugün akşam teslimat', fee: SAME_DAY_FEE },
      ] as const).map((o) => (
        <Card key={o.key} selected={shipping === o.key} onPress={() => setShipping(o.key)} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Radio selected={shipping === o.key} />
          <View style={{ flex: 1 }}>
            <Text variant="titleSm">{o.title}</Text>
            <Text variant="bodySm" color="onSurfaceVariant">{o.desc}</Text>
          </View>
          <Text variant="titleSm" color={o.fee === 0 ? 'success' : 'onSurface'} tabular>{o.fee === 0 ? 'Ücretsiz' : formatPrice(o.fee)}</Text>
        </Card>
      ))}

      {/* Kart */}
      <SectionTitle icon="credit-card" title="Kart Bilgileri" />
      {cards.data?.map((c) => (
        <Card key={c.id} selected={cardId === c.id} onPress={() => setCardId(c.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Radio selected={cardId === c.id} />
          <View style={{ flex: 1 }}>
            <Text variant="titleSm">{c.brand} •••• {c.last4}</Text>
            <Text variant="bodySm" color="onSurfaceVariant">{c.holder} · {c.expiry}</Text>
          </View>
        </Card>
      ))}
      <Card selected={cardId === 'new'} onPress={cards.data?.length ? () => setCardId('new') : undefined} style={{ gap: spacing.md }}>
        {!!cards.data?.length && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Radio selected={cardId === 'new'} />
            <Text variant="titleSm" style={{ flex: 1 }}>Yeni kart ile öde</Text>
          </View>
        )}
        {cardId === 'new' && (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
              <Icon name="lock" size={14} color="success" />
              <Text variant="bodySm" color="success">256-bit SSL ile korunur</Text>
            </View>
            <Input label="Kart Üzerindeki İsim" value={card.holder} onChangeText={(holder) => setCard((c) => ({ ...c, holder }))} autoCapitalize="characters" autoComplete="cc-name" placeholder="ZEYNEP KAYA" />
            <Input label="Kart Numarası" value={card.number} onChangeText={(v) => setCard((c) => ({ ...c, number: groupCard(v) }))} keyboardType="number-pad" autoComplete="cc-number" placeholder="0000 0000 0000 0000" icon="credit-card" />
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <View style={{ flex: 1 }}>
                <Input label="Son Kullanma" value={card.expiry} onChangeText={(v) => setCard((c) => ({ ...c, expiry: formatExpiry(v) }))} keyboardType="number-pad" autoComplete="cc-exp" placeholder="AA/YY" />
              </View>
              <View style={{ flex: 1 }}>
                <Input label="CVV" value={card.cvc} onChangeText={(v) => setCard((c) => ({ ...c, cvc: v.replace(/\D/g, '').slice(0, 4) }))} keyboardType="number-pad" autoComplete="cc-csc" secureTextEntry placeholder="•••" />
              </View>
            </View>
          </>
        )}
      </Card>

      {/* Özet */}
      <Card style={{ gap: spacing.sm, marginTop: spacing.sm }}>
        <SummaryRow label={`Ürünler (${t.count} adet)`} value={formatPrice(t.subTotal)} />
        <SummaryRow label="Kargo" value={t.shippingFee === 0 ? 'Ücretsiz' : formatPrice(t.shippingFee)} accent={t.shippingFee === 0} />
        <Divider spacing={spacing.xs} />
        <SummaryRow label="Ödenecek Tutar" value={formatPrice(t.total)} strong />
      </Card>
      {address && (
        <Pressable onPress={() => router.push('/addresses')}>
          <Text variant="bodySm" color="onSurfaceVariant" center style={{ padding: spacing.sm, borderRadius: radius.md, backgroundColor: colors.surfaceContainerLow }}>
            Siparişiniz {address.district} / {address.city} adresine gönderilecek.
          </Text>
        </Pressable>
      )}
    </Screen>
  );
}

export default function CheckoutScreen() {
  return (
    <RequireAuth>
      <CheckoutContent />
    </RequireAuth>
  );
}
