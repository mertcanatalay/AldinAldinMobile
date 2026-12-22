import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet } from 'react-native';
import type { Product } from '@/api/types';
import { Icon } from '@/components/ui';
import { useFavoritesStore, useIsFavorite } from '@/store/favorites';
import { radius, useTheme } from '@/theme';

type FavProduct = Pick<Product, 'id' | 'name' | 'price' | 'image' | 'stock' | 'freeShipping'>;

export function FavoriteButton({ product, size = 32 }: { product: FavProduct; size?: number }) {
  const { colors } = useTheme();
  const active = useIsFavorite(product.id);
  const toggle = useFavoritesStore((s) => s.toggle);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={active ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      accessibilityState={{ selected: active }}
      hitSlop={8}
      onPress={() => {
        void Haptics.selectionAsync();
        toggle(product);
      }}
      style={{
        width: size,
        height: size,
        borderRadius: radius.full,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.surfaceContainerLowest + 'E6',
        borderWidth: StyleSheet.hairlineWidth * 2,
        borderColor: colors.outlineVariant,
      }}
    >
      <Icon name={active ? 'favorite' : 'favorite-border'} size={Math.round(size * 0.56)} color={active ? 'error' : 'onSurfaceVariant'} />
    </Pressable>
  );
}
