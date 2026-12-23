import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet } from 'react-native';
import { Icon } from '@/components/ui';
import type { FavProduct } from '@/store/favorites';
import { useFavorites } from '@/store/useFavorites';
import { radius, useTheme } from '@/theme';

export function FavoriteButton({ product, size = 32 }: { product: FavProduct; size?: number }) {
  const { colors } = useTheme();
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(product.id);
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
