import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { errorMessage } from '@/api/client';
import { reviewApi } from '@/api/endpoints';
import { queryKeys } from '@/api/queries';
import type { OrderItem } from '@/api/types';
import { ProductImage } from '@/components/product/ProductImage';
import { Button, Icon, IconButton, Input, Text } from '@/components/ui';
import { toast } from '@/lib/toast';
import { spacing, useTheme } from '@/theme';

const MIN_COMMENT = 10;
const MAX_COMMENT = 1000;
const LABELS = ['', 'Çok kötü', 'Kötü', 'İdare eder', 'İyi', 'Çok iyi'];

interface Props {
  /** Değerlendirilecek kalem; null ise kapalı */
  item: OrderItem | null;
  onClose: () => void;
  onReviewed: (productId: string) => void;
}

/** Siparişlerim > sipariş detayında teslim alınmış ürün için puan + yorum (web'deki ReviewDialog ile aynı kurallar) */
export function ReviewSheet({ item, onClose, onReviewed }: Props) {
  const { colors } = useTheme();
  const qc = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  // kapanırken formu sıfırla: bir sonraki ürün temiz formla açılır
  const close = () => {
    setRating(5);
    setComment('');
    onClose();
  };

  const submit = useMutation({
    mutationFn: () => reviewApi.create(item!.productId, rating, comment.trim()),
    onSuccess: () => {
      toast.success('Değerlendirmeniz için teşekkürler');
      void qc.invalidateQueries({ queryKey: queryKeys.reviews(item!.productId) });
      void qc.invalidateQueries({ queryKey: queryKeys.product(item!.productId) });
      onReviewed(item!.productId);
      close();
    },
    onError: (e) => toast.error('Değerlendirme gönderilemedi', errorMessage(e)),
  });

  const tooShort = comment.trim().length < MIN_COMMENT;

  return (
    <Modal visible={!!item} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: spacing.page, gap: spacing.sm }}>
            <Text variant="titleLg" style={{ flex: 1 }}>Ürünü Değerlendir</Text>
            <IconButton icon="close" accessibilityLabel="Kapat" onPress={close} />
          </View>

          <ScrollView contentContainerStyle={{ padding: spacing.page, paddingTop: 0, gap: spacing.lg }} keyboardShouldPersistTaps="handled">
            {item && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <ProductImage uri={item.image} style={{ width: 56, height: 56 }} />
                <View style={{ flex: 1 }}>
                  <Text variant="titleSm" numberOfLines={2}>{item.name}</Text>
                  {!!item.sellerName && <Text variant="bodySm" color="onSurfaceVariant">Satıcı: {item.sellerName}</Text>}
                </View>
              </View>
            )}

            <View style={{ gap: spacing.sm, alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', gap: spacing.sm }} accessibilityRole="adjustable" accessibilityLabel={`Puan: ${rating} / 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Pressable
                    key={n}
                    accessibilityRole="button"
                    accessibilityLabel={`${n} yıldız`}
                    accessibilityState={{ selected: n <= rating }}
                    hitSlop={6}
                    onPress={() => {
                      setRating(n);
                      void Haptics.selectionAsync();
                    }}
                  >
                    <Icon name={n <= rating ? 'star' : 'star-border'} size={40} color={n <= rating ? 'secondaryContainer' : 'outline'} />
                  </Pressable>
                ))}
              </View>
              <Text variant="labelMd" color="onSurfaceVariant">{LABELS[rating]}</Text>
            </View>

            <Input
              label="Yorumunuz"
              placeholder={`Ürün hakkındaki düşüncelerinizi paylaşın (en az ${MIN_COMMENT} karakter)`}
              value={comment}
              onChangeText={(t) => setComment(t.slice(0, MAX_COMMENT))}
              multiline
              numberOfLines={5}
              style={{ minHeight: 120, textAlignVertical: 'top' }}
              hint={`${comment.length}/${MAX_COMMENT}`}
            />
          </ScrollView>

          <View style={{ padding: spacing.page }}>
            <Button title="Gönder" loading={submit.isPending} disabled={tooShort} onPress={() => submit.mutate()} />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
