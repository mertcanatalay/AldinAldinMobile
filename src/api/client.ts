import axios, { isAxiosError, type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { API_URL } from '@/lib/config';
import { tokenStorage } from '@/lib/tokenStorage';
import type { ApiError, AuthResponse } from './types';

// eslint-disable-next-line import/no-named-as-default-member
export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Oturum tamamen düştüğünde (refresh da başarısız) auth store'u temizlemek için
let onSessionExpired: () => void = () => undefined;
export const setSessionExpiredHandler = (fn: () => void) => {
  onSessionExpired = fn;
};

// Aynı anda düşen 401'ler tek bir yenileme isteğini bekler
let refreshing: Promise<string> | null = null;

async function refreshAccessToken() {
  const refreshToken = await tokenStorage.getRefreshToken();
  if (!refreshToken) throw new Error('refresh token yok');
  const { data } = await axios.post<AuthResponse>(`${API_URL}/auth/refresh-token`, { refreshToken }, { timeout: 15000 });
  await tokenStorage.save(data.token, data.refreshToken);
  return data.token;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const config = error.config as RetriableConfig | undefined;
    const isAuthCall = config?.url?.startsWith('/auth/');

    // /auth/login gibi isteklerde 401 = hatalı bilgi; oturum yenilemeye girme
    if (error.response?.status === 401 && config && !isAuthCall && !config._retried) {
      config._retried = true;
      try {
        refreshing ??= refreshAccessToken().finally(() => (refreshing = null));
        const token = await refreshing;
        config.headers.Authorization = `Bearer ${token}`;
        return api(config);
      } catch {
        await tokenStorage.clear();
        onSessionExpired();
      }
    }
    return Promise.reject(error);
  },
);

/** Kullanıcıya gösterilecek Türkçe hata metni */
export function errorMessage(error: unknown): string {
  if (isAxiosError<ApiError>(error)) {
    if (error.response?.data?.message) return error.response.data.message;
    if (error.code === 'ECONNABORTED') return 'Sunucu yanıt vermedi, lütfen tekrar deneyin.';
    if (!error.response) return 'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.';
  }
  if (error instanceof Error && error.message) return error.message;
  return 'Bir hata oluştu, lütfen tekrar deneyin.';
}

/** Alan bazlı doğrulama hataları (react-hook-form setError için) */
export function fieldErrors(error: unknown): Record<string, string> {
  if (!isAxiosError<ApiError>(error) || !error.response?.data?.errors) return {};
  return Object.fromEntries(Object.entries(error.response.data.errors).map(([k, v]) => [k, v[0] ?? '']));
}
