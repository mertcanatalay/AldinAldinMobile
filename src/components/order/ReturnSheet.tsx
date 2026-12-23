import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { errorMessage } from '@/api/client';
import { returnApi } from '@/api/endpoints';
import { queryKeys } from '@/api/queries';
import type { OrderItem, ReturnReason } from '@/api/types';
import { ProductImage } from '@/components/product/ProductImage';
import { Button, Chip, IconButton, Input, Text } from '@/components/ui';
import { formatPrice } from '@/lib/format';
import { toast } from '@/lib/toast';
import { spacing, useTheme } from '@/theme';

/** API EnumText.Reason ile aynı metinler */
export const RETURN_REASONS: ReturnReason[] = ['Hasarlı ürün', 'Yanlış ürün', 'Beklentimi karşılamadı', 'Beden / renk uymadı', 'Diğer'];
export const RETURN_DAYS = 14;
const MAX_NOTE = 1000;

interface Props {
  orderNo: string;
  /** İade edilecek kalem; null ise kapalı */
  item: OrderItem | null;
  onClose: () => void;
}

/** Siparişlerim > sipariş detayında teslim alınmış ürün için iade talebi (web'deki ReturnRequestDialog ile aynı kurallar) */
export function ReturnSheet({ orderNo, item, onClose }: Props) {
  const { colors } = useTheme();
  const qc = useQueryClient();
  const [reason, setReason] = useState<ReturnReason>(RETURN_REASONS[0]!);
  const [note, setNote] = useState('');

  // kapanırken formu sıfırla
  const close = () => {
    setReason(RETURN_REASONS[0]!);
    setNote('');
    onClose();
  };

  const submit = useMutation({
    mutationFn: () =>
      returnApi.create({ orderNo, productId: item!.productId, listingId: item!.listingId, reason, note: note.trim() || undefined }),
    onSuccess: () => {
      toast.success('İade talebiniz alındı', 'Satıcı inceledikten sonra size bildirim gelecek.');
      void qc.invalidateQueries({ queryKey: queryKeys.returns });
      close();
    },
    onError: (e) => toast.error('İade talebi oluşturulamadı', errorMessage(e)),
  });

  return (
    <Modal visible={!!item} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: spacing.page, gap: spacing.sm }}>
            <Text variant="titleLg" style={{ flex: 1 }}>İade Talebi</Text>
            <IconButton icon="close" accessibilityLabel="Kapat" onPress={close} />
          </View>

          <ScrollView contentContainerStyle={{ padding: spacing.page, paddingTop: 0, gap: spacing.lg }} keyboardShouldPersistTaps="handled">
            {item && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <ProductImage uri={item.image} style={{ width: 56, height: 56 }} />
                <View style={{ flex: 1 }}>
                  <Text variant="titleSm" numberOfLines={2}>{item.name}</Text>
                  <Text variant="bodySm" color="onSurfaceVariant">
                    {[item.sellerName && `Satıcı: ${item.sellerName}`, `${item.quantity} adet · ${formatPrice(item.unitPrice * item.quantity)}`].filter(Boolean).join(' · ')}
                  </Text>
                </View>
              </View>
            )}

            <View style={{ gap: spacing.sm }}>
              <Text variant="titleSm">İade nedeni</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                {RETURN_REASONS.map((r) => (
                  <Chip key={r} label={r} selected={reason === r} onPress={() => setReason(r)} />
                ))}
              </View>
            </View>

            <Input
              label="Açıklama (isteğe bağlı)"
              placeholder="Sorunu kısaca anlatın"
              value={note}
              onChangeText={(t) => setNote(t.slice(0, MAX_NOTE))}
              multiline
              numberOfLines={4}
              style={{ minHeight: 100, textAlignVertical: 'top' }}
              hint={`${note.length}/${MAX_NOTE}`}
            />

            <Text variant="bodySm" color="onSurfaceVariant">
              İade talebi teslimattan sonra {RETURN_DAYS} gün içinde oluşturulabilir. Satıcı onayladıktan sonra ürünü kargoya vermeniz istenir;
              ücret iadesi ürün satıcıya ulaştığında yapılır.
            </Text>
          </ScrollView>

          <View style={{ padding: spacing.page }}>
            <Button title="İade Talebi Oluştur" loading={submit.isPending} onPress={() => submit.mutate()} />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
