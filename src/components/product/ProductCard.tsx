import { router } from 'expo-router';
import { memo } from 'react';
import { View } from 'react-native';
import type { Product } from '@/api/types';
import { Card, Text } from '@/components/ui';
import { formatPrice } from '@/lib/format';
import { radius, spacing } from '@/theme';
import { FavoriteButton } from './FavoriteButton';
import { ProductImage } from './ProductImage';

/** Tasarım: card-interactive (2 sütunlu ızgara) */
export const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  return (
    <Card
      padding={10}
      onPress={() => router.push(`/product/${product.id}`)}
      style={{ flex: 1, gap: spacing.sm }}
      accessibilityLabel={`${product.name}, ${formatPrice(product.price)}`}
    >
      <View>
        <ProductImage uri={product.image} style={{ width: '100%', aspectRatio: 1 }} rounded={radius.md} />
        <View style={{ position: 'absolute', top: spacing.sm, right: spacing.sm }}>
          <FavoriteButton product={product} />
        </View>
      </View>
      <View style={{ flex: 1, justifyContent: 'space-between', gap: spacing.xs, paddingHorizontal: 2 }}>
        <Text variant="titleSm" numberOfLines={2}>{product.name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs }}>
          <Text variant="titleMd" color="primary" tabular>{formatPrice(product.price)}</Text>
          {product.oldPrice ? (
            <Text variant="bodySm" color="outline" tabular style={{ textDecorationLine: 'line-through' }}>{formatPrice(product.oldPrice)}</Text>
          ) : null}
        </View>
      </View>
    </Card>
  );
});
