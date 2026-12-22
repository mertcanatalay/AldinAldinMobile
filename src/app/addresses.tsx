import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Alert, View } from 'react-native';
import { z } from 'zod';
import { errorMessage, fieldErrors } from '@/api/client';
import { useAddresses, useDeleteAddress, useSaveAddress } from '@/api/queries';
import type { Address, AddressType } from '@/api/types';
import { CityDistrictFields } from '@/components/CityDistrictFields';
import { RequireAuth } from '@/components/RequireAuth';
import { Badge, Button, Card, Chip, Divider, FormInput, Icon, Loading, Screen, Text, type IconName } from '@/components/ui';
import { formatPhone } from '@/lib/format';
import { toast } from '@/lib/toast';
import { phoneSchema } from '@/lib/validation';
import { spacing } from '@/theme';

const TYPES: { type: AddressType; icon: IconName }[] = [
  { type: 'Ev', icon: 'home' },
  { type: 'İş', icon: 'work' },
  { type: 'Diğer', icon: 'place' },
];

const schema = z.object({
  type: z.enum(['Ev', 'İş', 'Diğer']),
  title: z.string().trim().min(1, 'Adres başlığı zorunludur.').max(50),
  fullName: z.string().trim().min(3, 'Ad soyad zorunludur.'),
  phone: phoneSchema,
  city: z.string().min(1, 'İl seçin.'),
  district: z.string().min(1, 'İlçe seçin.'),
  line: z.string().trim().min(10, 'Açık adres en az 10 karakter olmalıdır.').max(500),
});
type Form = z.infer<typeof schema>;

const empty: Form = { type: 'Ev', title: 'Ev', fullName: '', phone: '', city: '', district: '', line: '' };

function Content() {
  const addresses = useAddresses();
  const save = useSaveAddress();
  const del = useDeleteAddress();
  const [editing, setEditing] = useState<Address | null>(null);
  const { control, handleSubmit, reset, setValue, setError, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: empty });

  const startEdit = (a: Address) => {
    setEditing(a);
    reset({ type: a.type, title: a.title, fullName: a.fullName, phone: a.phone, city: a.city, district: a.district, line: a.line });
  };
  const cancelEdit = () => {
    setEditing(null);
    reset(empty);
  };

  const onSubmit = handleSubmit(async (f) => {
    try {
      await save.mutateAsync({ id: editing?.id, body: { ...f, postalCode: editing?.postalCode ?? null, isDefault: editing?.isDefault ?? !addresses.data?.length } });
      toast.success(editing ? 'Adres güncellendi' : 'Adres kaydedildi');
      cancelEdit();
    } catch (e) {
      const fe = fieldErrors(e);
      Object.entries(fe).forEach(([k, v]) => k in empty && setError(k as keyof Form, { message: v }));
      if (!Object.keys(fe).length) toast.error('Adres kaydedilemedi', errorMessage(e));
    }
  });

  const setDefault = (a: Address) =>
    save.mutate(
      { id: a.id, body: { ...a, isDefault: true } },
      { onSuccess: () => toast.success('Varsayılan adres değiştirildi'), onError: (e) => toast.error(errorMessage(e)) },
    );

  const confirmDelete = (a: Address) =>
    Alert.alert('Adres silinsin mi?', `"${a.title}" adresi silinecek.`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => del.mutate(a.id, { onError: (e) => toast.error(errorMessage(e)) }) },
    ]);

  const type = useWatch({ control, name: 'type' });
  const district = useWatch({ control, name: 'district' });

  return (
    <Screen header={{ title: 'Kayıtlı Adreslerim' }}>
      {addresses.isLoading ? (
        <Loading />
      ) : (
        addresses.data?.map((a) => (
          <Card key={a.id} selected={a.isDefault} style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Icon name={TYPES.find((t) => t.type === a.type)?.icon ?? 'place'} color="primary" />
              <Text variant="titleMd" style={{ flex: 1 }}>{a.title}</Text>
              {a.isDefault && <Badge label="Varsayılan" tone="primary" />}
            </View>
            <Text variant="titleSm">{a.fullName}</Text>
            <Text variant="bodyMd" color="onSurfaceVariant">{a.line}, {a.district} / {a.city}</Text>
            <Text variant="bodySm" color="onSurfaceVariant">{formatPhone(a.phone)}</Text>
            <Divider spacing={spacing.xs} />
            <View style={{ flexDirection: 'row', gap: spacing.lg, justifyContent: 'flex-end' }}>
              {!a.isDefault && <Text variant="labelMd" color="primary" onPress={() => setDefault(a)}>Varsayılan Yap</Text>}
              <Text variant="labelMd" color="primary" onPress={() => startEdit(a)}>Düzenle</Text>
              <Text variant="labelMd" color="error" onPress={() => confirmDelete(a)}>Sil</Text>
            </View>
          </Card>
        ))
      )}

      {/* Yeni adres / düzenleme formu */}
      <Card style={{ gap: spacing.md, marginTop: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Icon name={editing ? 'edit-location-alt' : 'add-location-alt'} color="primary" />
          <Text variant="titleLg" style={{ flex: 1 }}>{editing ? 'Adresi Düzenle' : 'Yeni Adres Ekle'}</Text>
          {editing && <Text variant="labelMd" color="primary" onPress={cancelEdit}>Vazgeç</Text>}
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          {TYPES.map((t) => (
            <Chip
              key={t.type}
              label={t.type}
              icon={t.icon}
              selected={type === t.type}
              onPress={() => {
                setValue('type', t.type);
                if (!editing) setValue('title', t.type);
              }}
            />
          ))}
        </View>
        <FormInput control={control} name="title" label="Adres Başlığı" placeholder="Örn: Ev, Yazlık" />
        <FormInput control={control} name="fullName" label="Ad Soyad" placeholder="Zeynep Kaya" autoComplete="name" />
        <Controller
          control={control}
          name="city"
          render={({ field }) => (
            <CityDistrictFields
              city={field.value}
              district={district}
              onChange={({ city, district }) => {
                setValue('city', city, { shouldValidate: !!errors.city });
                setValue('district', district, { shouldValidate: !!errors.district });
              }}
              errors={{ city: errors.city?.message, district: errors.district?.message }}
            />
          )}
        />
        <FormInput control={control} name="line" label="Açık Adres" placeholder="Mahalle, cadde, sokak, bina ve daire no" multiline autoComplete="street-address" />
        <FormInput control={control} name="phone" label="Telefon" placeholder="05XX XXX XX XX" keyboardType="phone-pad" autoComplete="tel" />
        <Button title={editing ? 'Değişiklikleri Kaydet' : 'Adresi Kaydet'} loading={save.isPending} onPress={() => void onSubmit()} />
      </Card>
    </Screen>
  );
}

export default function AddressesScreen() {
  return <RequireAuth><Content /></RequireAuth>;
}
