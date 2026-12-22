import { useState, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { fonts, radius, spacing, useTheme } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export interface InputProps extends TextInputProps {
  label?: string;
  icon?: IconName;
  error?: string;
  hint?: string;
  /** Şifre alanında göster/gizle butonu */
  secureToggle?: boolean;
  ref?: Ref<ComponentRef<typeof TextInput>>;
}

export function Input({ label, icon, error, hint, secureToggle, secureTextEntry, style, onFocus, onBlur, ref, ...rest }: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const borderColor = error ? colors.error : focused ? colors.primary : colors.outlineVariant;

  return (
    <View style={{ gap: spacing.xs }}>
      {label && <Text variant="labelMd" color="onSurfaceVariant">{label}</Text>}
      <View
        style={{
          flexDirection: 'row',
          alignItems: rest.multiline ? 'flex-start' : 'center',
          gap: spacing.sm,
          minHeight: 52,
          paddingHorizontal: spacing.md,
          paddingVertical: rest.multiline ? spacing.md : 0,
          borderRadius: radius.md,
          borderWidth: focused ? 2 : StyleSheet.hairlineWidth * 2,
          borderColor,
          backgroundColor: colors.surfaceContainerLowest,
        }}
      >
        {icon && <Icon name={icon} size={20} color={focused ? 'primary' : 'onSurfaceVariant'} />}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.outline}
          selectionColor={colors.primary}
          secureTextEntry={secureToggle ? hidden : secureTextEntry}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[{ flex: 1, fontFamily: fonts.body, fontSize: 16, color: colors.onSurface, paddingVertical: spacing.sm }, rest.multiline && { minHeight: 80, textAlignVertical: 'top' }, style]}
          {...rest}
        />
        {secureToggle && (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={8} accessibilityLabel={hidden ? 'Şifreyi göster' : 'Şifreyi gizle'}>
            <Icon name={hidden ? 'visibility' : 'visibility-off'} size={20} color="onSurfaceVariant" />
          </Pressable>
        )}
      </View>
      {error ? (
        <Text variant="bodySm" color="error">{error}</Text>
      ) : hint ? (
        <Text variant="bodySm" color="onSurfaceVariant">{hint}</Text>
      ) : null}
    </View>
  );
}
