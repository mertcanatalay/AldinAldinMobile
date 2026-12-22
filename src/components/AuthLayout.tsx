import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, IconButton, Text } from '@/components/ui';
import { radius, spacing, useTheme } from '@/theme';

interface Props {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
  headerRight?: ReactNode;
  back?: boolean;
}

/** Giriş / kayıt / şifre ekranlarının ortak düzeni */
export function AuthLayout({ title, description, children, footer, headerRight, back = true }: Props) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: spacing.page, gap: spacing.xl }} keyboardShouldPersistTaps="handled">
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 40 }}>
            {back && router.canGoBack() ? <IconButton icon="arrow-back" accessibilityLabel="Geri" variant="plain" onPress={() => router.back()} /> : <View />}
            {headerRight}
          </View>

          <View style={{ alignItems: 'center', gap: spacing.sm }}>
            <View style={{ width: 56, height: 56, borderRadius: radius.lg, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="shopping-bag" size={28} color="onPrimary" />
            </View>
            <Text variant="titleLg">AldinAldin</Text>
          </View>

          <View style={{ gap: spacing.sm }}>
            <Text variant="displayLg">{title}</Text>
            <Text variant="bodyLg" color="onSurfaceVariant">{description}</Text>
          </View>

          <View style={{ backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.outlineVariant, padding: spacing.lg, gap: spacing.md }}>
            {children}
          </View>

          {footer && <View style={{ marginTop: 'auto', alignItems: 'center' }}>{footer}</View>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
