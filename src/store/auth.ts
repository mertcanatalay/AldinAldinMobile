import { create } from 'zustand';
import { setSessionExpiredHandler } from '@/api/client';
import { authApi, cartApi, userApi } from '@/api/endpoints';
import type { User } from '@/api/types';
import { queryClient } from '@/lib/queryClient';
import { tokenStorage } from '@/lib/tokenStorage';
import { useCartStore, listingIdOf } from './cart';

/** Misafirken cihazda biriken sepeti alıcının sunucu sepetine ekler; başarılıysa cihaz sepeti boşalır */
async function mergeGuestCart() {
  const { items, clear } = useCartStore.getState();
  if (items.length === 0) return;
  try {
    const cart = await cartApi.merge(items.map((i) => ({ listingId: listingIdOf(i.product), quantity: i.quantity, color: i.color })));
    queryClient.setQueryData(['cart'], cart);
    clear();
  } catch {
    // sunucuya ulaşılamazsa cihaz sepeti korunur, sonraki girişte tekrar denenir
  }
}

/** Mobil uygulama yalnızca alıcılar içindir; satıcı/admin web panelini kullanır */
export const BUYER_ONLY_MESSAGE = 'Mobil uygulama yalnızca alıcı hesapları içindir. Satıcı ve yönetici işlemleri için web panelini kullanın.';

type Status = 'loading' | 'authenticated' | 'guest';

interface AuthState {
  status: Status;
  user: User | null;
  /** Uygulama açılışında kayıtlı token varsa kullanıcıyı yükler */
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (body: Parameters<typeof authApi.register>[0]) => Promise<User>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  status: 'loading',
  user: null,

  bootstrap: async () => {
    const token = await tokenStorage.load();
    if (!token) return set({ status: 'guest' });
    try {
      const user = await userApi.me();
      if (user.role !== 'buyer') {
        await tokenStorage.clear();
        return set({ user: null, status: 'guest' });
      }
      set({ user, status: 'authenticated' });
    } catch {
      // ağ hatası veya geçersiz oturum: misafir olarak devam et
      set({ status: tokenStorage.getAccessToken() ? 'authenticated' : 'guest' });
    }
  },

  login: async (email, password) => {
    const res = await authApi.login(email, password);
    // token kaydedilmeden reddet: satıcı/admin mobilde oturum açamaz
    if (res.user.role !== 'buyer') throw new Error(BUYER_ONLY_MESSAGE);
    await tokenStorage.save(res.token, res.refreshToken);
    await mergeGuestCart();
    set({ user: res.user, status: 'authenticated' });
    return res.user;
  },

  register: async (body) => {
    const res = await authApi.register(body);
    await tokenStorage.save(res.token, res.refreshToken);
    await mergeGuestCart();
    set({ user: res.user, status: 'authenticated' });
    return res.user;
  },

  logout: async () => {
    await tokenStorage.clear();
    queryClient.removeQueries({ queryKey: ['orders'] });
    queryClient.removeQueries({ queryKey: ['addresses'] });
    queryClient.removeQueries({ queryKey: ['cards'] });
    queryClient.removeQueries({ queryKey: ['cart'] });
    set({ user: null, status: 'guest' });
  },
}));

setSessionExpiredHandler(() => {
  useAuthStore.setState({ user: null, status: 'guest' });
});
