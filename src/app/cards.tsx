import { router } from 'expo-router';
import { View } from 'react-native';
import { useCards } from '@/api/queries';
import { RequireAuth } from '@/components/RequireAuth';
import { Badge, Card, EmptyState, Icon, Loading, Screen, Text } from '@/components/ui';
import { radius, spacing, useTheme } from '@/theme';

function Content() {
  const { colors } = useTheme();
  const cards = useCards();

  return (
    <Screen header={{ title: 'Ödeme Yöntemlerim' }}>
      {cards.isLoading ? (
        <Loading />
      ) : !cards.data?.length ? (
        <EmptyState icon="credit-card" title="Kayıtlı kartınız yok" description="Ödeme sırasında kullandığınız kartlar burada listelenir." actionLabel="Alışverişe Başla" onAction={() => router.dismissTo('/')} />
      ) : (
        cards.data.map((c) => (
          <Card key={c.id} selected={c.isDefault} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View style={{ width: 52, height: 36, borderRadius: radius.sm, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="credit-card" color="onPrimary" />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleSm" tabular>{c.brand} •••• {c.last4}</Text>
              <Text variant="bodySm" color="onSurfaceVariant">{c.holder} · {c.expiry}</Text>
            </View>
            {c.isDefault && <Badge label="Varsayılan" tone="primary" />}
          </Card>
        ))
      )}
      <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center', padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceContainerLow }}>
        <Icon name="lock" size={16} color="success" />
        <Text variant="bodySm" color="onSurfaceVariant" style={{ flex: 1 }}>Kart numaranız saklanmaz; yalnızca son 4 hanesi gösterilir.</Text>
      </View>
    </Screen>
  );
}

export default function CardsScreen() {
  return <RequireAuth><Content /></RequireAuth>;
}
