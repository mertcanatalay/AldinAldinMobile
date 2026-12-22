import { Tabs, type BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Text, type IconName } from '@/components/ui';
import { useCartCount } from '@/store/useCart';
import { radius, spacing, useTheme } from '@/theme';

const TABS: Record<string, { label: string; icon: IconName; iconActive?: IconName }> = {
  index: { label: 'Keşfet', icon: 'explore' },
  categories: { label: 'Kategori', icon: 'grid-view' },
  cart: { label: 'Sepet', icon: 'shopping-bag' },
  favorites: { label: 'Favori', icon: 'favorite-border', iconActive: 'favorite' },
  account: { label: 'Hesabım', icon: 'person-outline', iconActive: 'person' },
};

/** Tasarımdaki alt menü: 5 sütun, ortada yükseltilmiş sepet butonu */
function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const cartCount = useCartCount();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.sm,
        paddingTop: spacing.sm,
        paddingBottom: Math.max(insets.bottom, spacing.sm),
        backgroundColor: colors.surfaceContainerLowest,
        borderTopWidth: StyleSheet.hairlineWidth * 2,
        borderTopColor: colors.outlineVariant,
      }}
    >
      {state.routes.map((route, index) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const focused = state.index === index;
        const onPress = () => {
          if (!focused) navigateToTab(route.key);
        };

        if (route.name === 'cart') {
          return (
            <View key={route.key} style={{ flex: 1, alignItems: 'center' }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Sepetim (${cartCount} ürün)`}
                onPress={onPress}
                style={({ pressed }) => ({
                  marginTop: -28,
                  width: 52,
                  height: 52,
                  borderRadius: radius.full,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: pressed ? colors.primaryContainer : colors.primary,
                  borderWidth: 3,
                  borderColor: colors.surfaceContainerLowest,
                })}
              >
                <Icon name="shopping-bag" size={22} color="onPrimary" />
                {cartCount > 0 && (
                  <View style={{ position: 'absolute', top: -4, right: -4, minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 4, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
                    <Text variant="labelSm" color="onSecondary" tabular>{cartCount > 99 ? '99+' : cartCount}</Text>
                  </View>
                )}
              </Pressable>
            </View>
          );
        }

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            onPress={onPress}
            style={{ flex: 1, alignItems: 'center', gap: 2, paddingVertical: 4 }}
          >
            <Icon name={focused ? tab.iconActive ?? tab.icon : tab.icon} size={22} color={focused ? 'primary' : 'onSurfaceVariant'} />
            <Text variant="bodySm" color={focused ? 'primary' : 'onSurfaceVariant'} style={{ fontFamily: 'SourceSans3_600SemiBold' }}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="categories" />
      <Tabs.Screen name="cart" />
      <Tabs.Screen name="favorites" />
      <Tabs.Screen name="account" />
    </Tabs>
  );
}
