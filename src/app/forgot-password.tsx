import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';
import { z } from 'zod';
import { errorMessage } from '@/api/client';
import { authApi } from '@/api/endpoints';
import { AuthLayout } from '@/components/AuthLayout';
import { Button, FormInput, Icon, Text } from '@/components/ui';
import { toast } from '@/lib/toast';
import { emailSchema } from '@/lib/validation';
import { radius, spacing, useTheme } from '@/theme';

const schema = z.object({ email: emailSchema });
type Form = z.infer<typeof schema>;

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { control, handleSubmit, formState: { isSubmitting } } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { email: '' } });

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await authApi.forgotPassword(email.trim());
      setSentTo(email.trim());
    } catch (e) {
      toast.error('Gönderilemedi', errorMessage(e));
    }
  });

  return (
    <AuthLayout
      title="Şifrenizi mi unuttunuz?"
      description="Kayıtlı e-posta adresinizi girin, şifre sıfırlama bağlantısını hemen gönderelim."
      footer={
        <View style={{ flexDirection: 'row', gap: spacing.xs }}>
          <Text color="onSurfaceVariant">Şifrenizi hatırladınız mı?</Text>
          <Text color="primary" variant="labelLg" onPress={() => router.back()}>Giriş Yap</Text>
        </View>
      }
    >
      {sentTo ? (
        <View style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md }}>
          <View style={{ width: 64, height: 64, borderRadius: radius.full, backgroundColor: colors.successContainer, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="mark-email-read" size={32} color="success" />
          </View>
          <Text variant="titleLg" center>Bağlantı gönderildi</Text>
          <Text variant="bodyMd" color="onSurfaceVariant" center>
            {sentTo} adresine bir sıfırlama kodu ve bağlantısı gönderdik. E-posta kutunuzu kontrol edin.
          </Text>
          <Button title="Tekrar Gönder" variant="outline" onPress={() => setSentTo(null)} />
        </View>
      ) : (
        <>
          <FormInput control={control} name="email" label="E-posta Adresi" icon="mail-outline" placeholder="ornek@eposta.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" onSubmitEditing={() => void onSubmit()} />
          <Button title="Sıfırlama Bağlantısı Gönder" loading={isSubmitting} onPress={() => void onSubmit()} />
        </>
      )}
    </AuthLayout>
  );
}
