import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { useProduct, useReviews } from '@/api/queries';
import { FavoriteButton } from '@/components/product/FavoriteButton';
import { ProductGallery } from '@/components/product/ProductGallery';
import { Badge, Button, Card, Divider, EmptyState, ErrorState, Icon, IconButton, Loading, QuantityStepper, Text } from '@/components/ui';
import { formatDate, formatPrice } from '@/lib/format';
import { toast } from '@/lib/toast';
import { useCart } from '@/store/useCart';
import { withOffer } from '@/lib/offers';
import { radius, spacing, useTheme } from '@/theme';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const product = useProduct(id);
  const reviews = useReviews(id);
  const reviewFirst = reviews.data?.pages[0];
  const reviewTotal = reviewFirst?.counts?.['Tümü'] ?? 0;
  const reviewList = reviews.data?.pages.flatMap((p) => p.items) ?? [];
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState<string>();
  // seçili satıcı teklifi (varsayılan: öne çıkan)
  const [listingId, setListingId] = useState<string>();

  if (product.isLoading) return <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}><Loading /></SafeAreaView>;
  if (product.isError || !product.data)
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
        <IconButton icon="arrow-back" accessibilityLabel="Geri" variant="plain" onPress={() => router.back()} style={{ margin: spacing.md }} />
        {product.isError ? <ErrorState message={errorMessage(product.error)} onRetry={() => void product.refetch()} /> : <EmptyState icon="inventory-2" title="Ürün bulunamadı" />}
      </SafeAreaView>
    );

  const offers = product.data.offers ?? [];
  const offer = offers.find((o) => o.listingId === (listingId ?? product.data.listingId));
  // fiyat / stok / satıcı seçili tekliften
  const p = offer ? withOffer(product.data, offer) : product.data;
  const selectedColor = color ?? p.colors[0]?.name;
  const outOfStock = p.stock <= 0;
  const discount = p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  const addToCart = () => {
    add({ id: p.id, listingId: p.listingId, sellerName: p.sellerName, name: p.name, price: p.price, image: p.image, stock: p.stock, freeShipping: p.freeShipping }, quantity, selectedColor);
    toast.success('Sepete eklendi', `${quantity} adet ${p.name}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl }}>
        {/* Görsel + üst butonlar */}
        <View>
          <ProductGallery images={p.images?.length ? p.images : [p.image]} accessibilityLabel={p.name} />
          <View style={{ position: 'absolute', top: insets.top + spacing.sm, left: spacing.page, right: spacing.page, flexDirection: 'row', justifyContent: 'space-between' }}>
            <IconButton icon="arrow-back" accessibilityLabel="Geri" onPress={() => router.back()} />
            <FavoriteButton product={p} size={40} />
          </View>
          <View style={{ position: 'absolute', left: spacing.page, bottom: spacing.md, flexDirection: 'row', gap: spacing.sm }}>
            {p.shipsToday && <Badge label="Yarın Kargoda" tone="primary" icon="local-shipping" />}
            {discount > 0 && <Badge label={`%${discount} İndirim`} tone="accent" />}
          </View>
        </View>

        <View style={{ padding: spacing.page, gap: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' }}>
            <Text variant="labelMd" color="onSurfaceVariant">{p.category} · {p.brand}</Text>
            {p.reviewCount > 0 && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, marginLeft: 'auto' }}>
                <Icon name="star" size={16} color="secondaryContainer" />
                <Text variant="labelMd" tabular>{p.rating.toFixed(1)}</Text>
                <Text variant="bodySm" color="onSurfaceVariant" tabular>({p.reviewCount} değerlendirme)</Text>
              </View>
            )}
          </View>
          <Text variant="headlineMd">{p.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm }}>
            <Text variant="headlineMd" color="primary" tabular>{formatPrice(p.price)}</Text>
            {discount > 0 && <Text variant="bodyLg" color="outline" tabular style={{ textDecorationLine: 'line-through' }}>{formatPrice(p.oldPrice!)}</Text>}
          </View>
          {p.freeShipping && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
              <Icon name="local-shipping" size={18} color="success" />
              <Text variant="bodyMd" color="success">Ücretsiz kargo</Text>
            </View>
          )}
          {p.stock > 0 && p.stock <= 5 && <Text variant="bodyMd" color="secondary">Son {p.stock} ürün!</Text>}
          {!!p.sellerName && <Text variant="bodyMd" color="onSurfaceVariant">Satıcı: <Text variant="labelMd">{p.sellerName}</Text></Text>}

          {offers.length > 1 && (
            <>
              <Divider spacing={spacing.xs} />
              <Text variant="titleMd">Bu ürünü satan satıcılar ({offers.length})</Text>
              <View style={{ gap: spacing.sm }}>
                {offers.map((o) => {
                  const active = o.listingId === p.listingId;
                  return (
                    <Pressable
                      key={o.listingId}
                      accessibilityRole="radio"
                      accessibilityLabel={`${o.sellerName}, ${formatPrice(o.price)}`}
                      accessibilityState={{ checked: active, disabled: o.stock <= 0 }}
                      disabled={o.stock <= 0}
                      onPress={() => {
                        setListingId(o.listingId);
                        setQuantity(1);
                      }}
                      style={{
                        flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.md,
                        borderWidth: active ? 2 : StyleSheet.hairlineWidth * 2, borderColor: active ? colors.primary : colors.outlineVariant,
                        opacity: o.stock <= 0 ? 0.5 : 1,
                      }}
                    >
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text variant="labelMd">{o.sellerName}</Text>
                        <Text variant="bodySm" color="onSurfaceVariant">
                          {[o.sellerRating > 0 && `★ ${o.sellerRating}`, o.freeShipping && 'Ücretsiz kargo', o.shipsToday && 'Bugün kargoda', o.stock <= 0 && 'Tükendi']
                            .filter(Boolean).join(' · ')}
                        </Text>
                      </View>
                      <Text variant="titleMd" tabular>{formatPrice(o.price)}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}

          {p.colors.length > 0 && (
            <>
              <Divider spacing={spacing.xs} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text variant="titleMd">Renk Seçeneği</Text>
                <Text variant="bodyMd" color="onSurfaceVariant">{selectedColor}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' }}>
                {p.colors.map((c) => {
                  const active = c.name === selectedColor;
                  return (
                    <Pressable
                      key={c.name}
                      accessibilityRole="radio"
                      accessibilityLabel={c.name}
                      accessibilityState={{ checked: active }}
                      onPress={() => setColor(c.name)}
                      style={{ width: 44, height: 44, borderRadius: radius.full, padding: 3, borderWidth: 2, borderColor: active ? colors.primary : 'transparent' }}
                    >
                      <View style={{ flex: 1, borderRadius: radius.full, backgroundColor: c.hex, borderWidth: StyleSheet.hairlineWidth * 2, borderColor: colors.outlineVariant }} />
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}

          <Divider spacing={spacing.xs} />
          <Text variant="titleMd">Ürün Açıklaması</Text>
          <Text variant="bodyLg" color="onSurfaceVariant">{p.description}</Text>

          {p.specs.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {p.specs.map((s) => (
                <View key={s.label} style={{ width: '48.5%', padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceContainerLow, gap: 2 }}>
                  <Text variant="bodySm" color="onSurfaceVariant">{s.label}</Text>
                  <Text variant="titleSm">{s.value}</Text>
                </View>
              ))}
            </View>
          )}

          <Divider spacing={spacing.xs} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Text variant="titleMd" style={{ flex: 1 }}>Değerlendirmeler</Text>
            {reviewTotal > 0 && (
              <>
                <Icon name="star" size={16} color="secondaryContainer" />
                <Text variant="titleSm" tabular>{(reviewFirst?.average ?? 0).toFixed(1).replace('.', ',')}</Text>
                <Text variant="bodySm" color="onSurfaceVariant" tabular>({reviewTotal})</Text>
              </>
            )}
          </View>
          {reviewList.length === 0 ? (
            <Text variant="bodyMd" color="onSurfaceVariant">{reviews.isLoading ? 'Yükleniyor…' : 'Henüz değerlendirme yapılmamış.'}</Text>
          ) : (
            reviewList.map((r) => (
              <Card key={r.id} style={{ gap: spacing.xs }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                  <Text variant="titleSm" style={{ flex: 1 }}>{r.author}</Text>
                  <View style={{ flexDirection: 'row' }}>
                    {[1, 2, 3, 4, 5].map((i) => <Icon key={i} name={i <= r.rating ? 'star' : 'star-border'} size={14} color="secondaryContainer" />)}
                  </View>
                </View>
                <Text variant="bodySm" color="outline">{formatDate(r.date)}</Text>
                <Text variant="bodyMd" color="onSurfaceVariant">{r.comment}</Text>
                {r.reply && (
                  <View style={{ marginTop: spacing.xs, paddingLeft: spacing.sm, borderLeftWidth: 3, borderLeftColor: colors.primary }}>
                    <Text variant="labelSm" color="onSurfaceVariant">Satıcı yanıtı</Text>
                    <Text variant="bodyMd">{r.reply}</Text>
                  </View>
                )}
              </Card>
            ))
          )}
          {reviews.hasNextPage && (
            <Button
              title={`Daha Fazla Yorum (${reviewTotal - reviewList.length})`}
              variant="outline"
              size="md"
              loading={reviews.isFetchingNextPage}
              onPress={() => void reviews.fetchNextPage()}
            />
          )}
        </View>
      </ScrollView>

      {/* Sabit sepet alanı */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.page, paddingTop: spacing.md, paddingBottom: Math.max(insets.bottom, spacing.md), backgroundColor: colors.surfaceContainerLowest, borderTopWidth: StyleSheet.hairlineWidth * 2, borderTopColor: colors.outlineVariant }}>
        {!outOfStock && <QuantityStepper value={quantity} onChange={setQuantity} max={Math.min(p.stock, 99)} />}
        <Button
          title={outOfStock ? 'Tükendi' : 'Sepete Ekle'}
          icon="shopping-bag"
          trailing={outOfStock ? undefined : formatPrice(p.price * quantity)}
          disabled={outOfStock}
          onPress={addToCart}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}
