import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { useEffect } from 'react';
import type { ServerCart } from '@/api/endpoints';
import { queryKeys } from '@/api/queries';
import { useAuthStore } from '@/store/auth';
import { API_ORIGIN } from './config';
import { queryClient } from './queryClient';
import { toast } from './toast';
import { tokenStorage } from './tokenStorage';

/** API: AldinAldinAPI.SignalR — RealtimeEvents */
interface NotificationEvent {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
}

const HUB_URL = `${API_ORIGIN}/hubs/app`;

/**
 * Giriş yapan alıcı için SignalR bağlantısı (uygulama açıkken).
 * Olaylar react-query önbelleğine yazılır: ekranlar ayrıca abone olmaz, kendiliğinden güncellenir.
 * Not: uygulama kapalıyken bildirim için ayrıca push notification gerekir.
 */
export function useRealtime() {
  const userId = useAuthStore((s) => (s.status === 'authenticated' ? s.user?.id : undefined));

  useEffect(() => {
    if (!userId) return;
    const connection = new HubConnectionBuilder()
      // token client.ts'deki yenileme ile güncellenir; her bağlanmada güncel hali okunur
      .withUrl(HUB_URL, { accessTokenFactory: () => tokenStorage.getAccessToken() ?? '' })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning)
      .build();

    connection.on('notification', (n: NotificationEvent) => {
      toast.info(n.title, n.message);
    });
    connection.on('orderUpdated', (e: { orderNo: string; status: string }) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      void queryClient.invalidateQueries({ queryKey: queryKeys.order(e.orderNo) });
    });
    // web'de / başka cihazda sepet değişti: güncel sepet doğrudan önbelleğe yazılır
    connection.on('cartChanged', (cart: ServerCart) => {
      queryClient.setQueryData(queryKeys.cart, cart);
    });

    let stopped = false;
    connection.start().catch((e: unknown) => {
      if (!stopped) console.warn('Anlık bildirim bağlantısı kurulamadı', e);
    });
    return () => {
      stopped = true;
      void connection.stop();
    };
  }, [userId]);
}
