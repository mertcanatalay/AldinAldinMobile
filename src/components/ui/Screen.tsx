import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, useTheme } from '@/theme';
import { IconButton } from './IconButton';
import { Text } from './Text';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  /** Geri butonu (varsayılan: geri gidilebiliyorsa) */
  back?: boolean;
  right?: ReactNode;
  left?: ReactNode;
}

export function Header({ title, subtitle, back = router.canGoBack(), right, left }: HeaderProps) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingHorizontal: spacing.page,
        paddingVertical: spacing.md,
        backgroundColor: colors.surface,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.outlineVariant,
      }}
    >
      {left ?? (back && <IconButton icon="arrow-back" accessibilityLabel="Geri" variant="plain" onPress={() => router.back()} />)}
      <View style={{ flex: 1 }}>
        {title && <Text variant="titleLg" numberOfLines={1}>{title}</Text>}
        {subtitle && <Text variant="bodySm" color="onSurfaceVariant">{subtitle}</Text>}
      </View>
      {right}
    </View>
  );
}

interface ScreenProps {
  children: ReactNode;
  header?: HeaderProps | false;
  /** Kaydırılabilir içerik (form, detay). Liste ekranlarında false verip FlatList kullanın. */
  scroll?: boolean;
  /** Altta sabit duran aksiyon alanı (ör. Sepete Ekle) */
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  refreshControl?: ScrollViewProps['refreshControl'];
  /** Sekme ekranlarında alt güvenli alanı tab bar yönetir */
  inTabs?: boolean;
}

export function Screen({ children, header, scroll = true, footer, contentStyle, refreshControl, inTabs }: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const content = [{ padding: spacing.page, gap: spacing.md }, contentStyle];

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.surface }}>
      {header !== false && header && <Header {...header} />}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={[content, { paddingBottom: (footer ? spacing.md : inTabs ? 96 : insets.bottom + spacing.xl) }]}
            keyboardShouldPersistTaps="handled"
            refreshControl={refreshControl}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={{ flex: 1 }}>{children}</View>
        )}
        {footer && (
          <View
            style={{
              paddingHorizontal: spacing.page,
              paddingTop: spacing.md,
              paddingBottom: Math.max(insets.bottom, spacing.md),
              backgroundColor: colors.surfaceContainerLowest,
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: colors.outlineVariant,
            }}
          >
            {footer}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
