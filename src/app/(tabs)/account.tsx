import { router, type Href } from 'expo-router';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
import { useAddresses, useOrders } from '@/api/queries';
import { Button, Card, EmptyState, Icon, Screen, Text, type IconName } from '@/components/ui';
import { initials } from '@/lib/format';
import { useAuthStore } from '@/store/auth';
import { radius, spacing, useTheme } from '@/theme';

function MenuRow({ icon, label, hint, onPress, danger }: { icon: IconName; label: string; hint?: string; onPress: () => void; danger?: boolean }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, backgroundColor: pressed ? colors.surfaceContainerLow : 'transparent' })}>
      <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: danger ? colors.errorContainer : colors.surfaceContainerLow, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} color={danger ? 'error' : 'primary'} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="titleSm" color={danger ? 'error' : 'onSurface'}>{label}</Text>
        {hint && <Text variant="bodySm" color="onSurfaceVariant">{hint}</Text>}
      </View>
      {!danger && <Icon name="chevron-right" color="onSurfaceVariant" />}
    </Pressable>
  );
}

export default function AccountScreen() {
  const { colors } = useTheme();
  const { status, user, logout } = useAuthStore();
  const orders = useOrders();
  const addresses = useAddresses();

  if (status !== 'authenticated' || !user)
    return (
      <Screen inTabs scroll={false} header={{ title: 'Hesabım', back: false }}>
        <EmptyState
          icon="person-outline"
          title="Hesabınıza giriş yapın"
          description="Siparişlerinizi takip etmek, adreslerinizi yönetmek ve hızlı alışveriş yapmak için giriş yapın."
          actionLabel="Giriş Yap"
          onAction={() => router.push('/login')}
        />
        <View style={{ paddingHorizontal: spacing.page, paddingBottom: 110 }}>
          <Button title="Kayıt Ol" variant="outline" onPress={() => router.push('/register')} />
        </View>
      </Screen>
    );

  const fullName = `${user.firstName} ${user.lastName}`;
  const activeShipments = (orders.data ?? []).filter((o) => o.status === 'Kargoda').length;
  const go = (href: Href) => () => router.push(href);

  const confirmLogout = () =>
    Alert.alert('Çıkış yapılsın mı?', 'Sepetiniz ve favorileriniz bu cihazda kalır.', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Çıkış Yap', style: 'destructive', onPress: () => void logout() },
    ]);

  const stats = [
    { label: 'Siparişlerim', value: orders.data?.length, href: '/orders' as const },
    { label: 'Kargoda', value: activeShipments, href: '/orders' as const },
    { label: 'Adreslerim', value: addresses.data?.length, href: '/addresses' as const },
  ];

  return (
    <Screen inTabs header={{ title: 'Hesabım', back: false }}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ width: 60, height: 60, borderRadius: radius.full, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Text variant="headlineSm" color="onPrimary">{initials(fullName)}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="titleLg">{fullName}</Text>
          <Text variant="bodyMd" color="onSurfaceVariant" numberOfLines={1}>{user.email}</Text>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {stats.map((s) => (
          <Card key={s.label} onPress={go(s.href)} style={{ flex: 1, alignItems: 'center', gap: 2 }} padding={spacing.md}>
            <Text variant="headlineSm" color="primary" tabular>{s.value ?? '–'}</Text>
            <Text variant="bodySm" color="onSurfaceVariant">{s.label}</Text>
          </Card>
        ))}
      </View>

      <Card padding={0} style={{ overflow: 'hidden' }}>
        {[
          { icon: 'inventory-2' as const, label: 'Sipariş Geçmişi', hint: activeShipments ? `${activeShipments} aktif kargo yolda` : undefined, onPress: go('/orders') },
          { icon: 'assignment-return' as const, label: 'İadelerim', onPress: go('/returns') },
          { icon: 'location-on' as const, label: 'Kayıtlı Adreslerim', onPress: go('/addresses') },
          { icon: 'credit-card' as const, label: 'Ödeme Yöntemlerim', onPress: go('/cards') },
          { icon: 'help-outline' as const, label: 'Yardım ve Destek', onPress: () => void Linking.openURL('mailto:destek@aldinaldin.com') },
        ].map((r, i) => (
          <View key={r.label} style={{ borderTopWidth: i ? StyleSheet.hairlineWidth * 2 : 0, borderTopColor: colors.outlineVariant }}>
            <MenuRow {...r} />
          </View>
        ))}
      </Card>

      <Card padding={0} style={{ overflow: 'hidden' }}>
        <MenuRow icon="logout" label="Çıkış Yap" onPress={confirmLogout} danger />
      </Card>
    </Screen>
  );
}
