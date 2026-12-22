import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { z } from 'zod';
import { errorMessage, fieldErrors } from '@/api/client';
import { AuthLayout } from '@/components/AuthLayout';
import { Button, FormInput, Icon, Text } from '@/components/ui';
import { toast } from '@/lib/toast';
import { emailSchema, passwordSchema, phoneSchema } from '@/lib/validation';
import { useAuthStore } from '@/store/auth';
import { spacing } from '@/theme';

const schema = z
  .object({
    fullName: z.string().trim().refine((v) => v.split(/\s+/).length >= 2, 'Adınızı ve soyadınızı girin.'),
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    password2: z.string(),
    accepted: z.literal(true, { error: 'Devam etmek için sözleşmeyi onaylayın.' }),
  })
  .refine((v) => v.password === v.password2, { path: ['password2'], message: 'Şifreler eşleşmiyor.' });

type Form = z.input<typeof schema>;

export default function RegisterScreen() {
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const register = useAuthStore((s) => s.register);
  const { control, handleSubmit, setError, formState: { isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', email: '', phone: '', password: '', password2: '', accepted: false as unknown as true },
  });

  const onSubmit = handleSubmit(async (f) => {
    // "Ad Soyad" tek alan; son kelime soyad
    const parts = f.fullName.trim().split(/\s+/);
    const lastName = parts.pop()!;
    try {
      await register({ firstName: parts.join(' '), lastName, email: f.email.trim(), phone: f.phone, password: f.password, password2: f.password2 });
      toast.success('Hesabınız oluşturuldu', 'AldinAldin dünyasına hoş geldiniz!');
      router.replace((redirect as Href) ?? '/');
    } catch (e) {
      const fe = fieldErrors(e);
      for (const [k, v] of Object.entries(fe)) {
        const key = k === 'firstName' || k === 'lastName' ? 'fullName' : k;
        if (key in schema.shape || key === 'fullName') setError(key as keyof Form, { message: v });
      }
      if (!Object.keys(fe).length) toast.error('Kayıt olunamadı', errorMessage(e));
    }
  });

  return (
    <AuthLayout
      title="Hesap oluşturun"
      description="AldinAldin dünyasına katılın, favorilerinizi kaydedin ve hızlı alışveriş yapın."
      footer={
        <View style={{ flexDirection: 'row', gap: spacing.xs }}>
          <Text color="onSurfaceVariant">Zaten hesabınız var mı?</Text>
          <Text color="primary" variant="labelLg" onPress={() => router.replace({ pathname: '/login', params: redirect ? { redirect } : {} })}>Giriş Yap</Text>
        </View>
      }
    >
      <FormInput control={control} name="fullName" label="Ad Soyad" icon="person-outline" placeholder="Zeynep Kaya" autoComplete="name" textContentType="name" autoCapitalize="words" />
      <FormInput control={control} name="email" label="E-posta Adresi" icon="mail-outline" placeholder="ornek@eposta.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <FormInput control={control} name="phone" label="Telefon" icon="phone-iphone" placeholder="05XX XXX XX XX" keyboardType="phone-pad" autoComplete="tel" />
      <FormInput control={control} name="password" label="Şifre" icon="lock-outline" placeholder="Şifreniz" secureToggle hint="En az 8 karakter; büyük harf, küçük harf ve rakam içermelidir." autoComplete="new-password" textContentType="newPassword" />
      <FormInput control={control} name="password2" label="Şifre Tekrar" icon="lock-outline" placeholder="Şifrenizi tekrar girin" secureToggle autoComplete="new-password" />
      <Controller
        control={control}
        name="accepted"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <View style={{ gap: spacing.xs }}>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: !!value }} onPress={() => onChange(!value)} style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
              <Icon name={value ? 'check-box' : 'check-box-outline-blank'} color={value ? 'primary' : 'outline'} />
              <Text variant="bodyMd" color="onSurfaceVariant" style={{ flex: 1 }}>
                <Text variant="bodyMd" color="primary">Üyelik Sözleşmesi</Text> ve <Text variant="bodyMd" color="primary">KVKK Aydınlatma Metni</Text>{"'"}ni okudum, onaylıyorum.
              </Text>
            </Pressable>
            {error && <Text variant="bodySm" color="error">{error.message}</Text>}
          </View>
        )}
      />
      <Button title="Hesap Oluştur" loading={isSubmitting} onPress={() => void onSubmit()} />
    </AuthLayout>
  );
}
