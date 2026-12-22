import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { z } from 'zod';
import { errorMessage } from '@/api/client';
import { AuthLayout } from '@/components/AuthLayout';
import { Button, FormInput, Text } from '@/components/ui';
import { toast } from '@/lib/toast';
import { emailSchema } from '@/lib/validation';
import { useAuthStore } from '@/store/auth';
import { spacing } from '@/theme';

const schema = z.object({ email: emailSchema, password: z.string().min(1, 'Şifre zorunludur.') });
type Form = z.infer<typeof schema>;

export default function LoginScreen() {
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const login = useAuthStore((s) => s.login);
  const { control, handleSubmit, formState: { isSubmitting } } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    try {
      const user = await login(email.trim(), password);
      toast.success(`Hoş geldiniz, ${user.firstName}`);
      if (redirect) router.replace(redirect as Href);
      else if (router.canGoBack()) router.back();
      else router.replace('/');
    } catch (e) {
      toast.error('Giriş yapılamadı', errorMessage(e));
    }
  });

  return (
    <AuthLayout
      title="Tekrar hoş geldiniz"
      description="Siparişlerinizi takip etmek ve alışverişe devam etmek için giriş yapın."
      headerRight={
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} hitSlop={8}>
          <Text variant="labelLg" color="primary">Misafir Gözat</Text>
        </Pressable>
      }
      footer={
        <View style={{ flexDirection: 'row', gap: spacing.xs }}>
          <Text color="onSurfaceVariant">Henüz hesabınız yok mu?</Text>
          <Text color="primary" variant="labelLg" onPress={() => router.replace({ pathname: '/register', params: redirect ? { redirect } : {} })}>Kayıt Ol</Text>
        </View>
      }
    >
      <FormInput control={control} name="email" label="E-posta Adresi" icon="mail-outline" placeholder="ornek@eposta.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
      <FormInput control={control} name="password" label="Şifre" icon="lock-outline" placeholder="Şifreniz" secureToggle autoComplete="current-password" textContentType="password" onSubmitEditing={() => void onSubmit()} returnKeyType="go" />
      <Pressable onPress={() => router.push('/forgot-password')} style={{ alignSelf: 'flex-end' }} hitSlop={8}>
        <Text variant="labelMd" color="primary">Şifremi unuttum</Text>
      </Pressable>
      <Button title="Giriş Yap" loading={isSubmitting} onPress={() => void onSubmit()} />
    </AuthLayout>
  );
}
