import { ActivityIndicator, View } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export function Loading() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.section }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

interface EmptyProps {
  icon: IconName;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyProps) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.section }}>
      <View style={{ width: 72, height: 72, borderRadius: radius.full, backgroundColor: colors.surfaceContainerLow, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={32} color="primary" />
      </View>
      <Text variant="headlineSm" center>{title}</Text>
      {description && <Text variant="bodyMd" color="onSurfaceVariant" center>{description}</Text>}
      {actionLabel && onAction && <Button title={actionLabel} onPress={onAction} fullWidth={false} style={{ marginTop: spacing.sm }} />}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <EmptyState icon="cloud-off" title="Bir sorun oluştu" description={message} actionLabel={onRetry ? 'Tekrar Dene' : undefined} onAction={onRetry} />;
}
