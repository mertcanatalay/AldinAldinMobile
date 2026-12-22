import { Platform } from 'react-native';

/**
 * Telefonda "localhost" telefonun kendisidir. Android emülatöründe bilgisayar 10.0.2.2'dir.
 * .env -> EXPO_PUBLIC_API_URL ile ezilebilir (gerçek cihazda bilgisayarın yerel IP'si).
 */
const fallbackHost = Platform.OS === 'android' ? 'http://10.0.2.2' : 'http://localhost';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? `${fallbackHost}:5084/api`).replace(/\/$/, '');
export const API_ORIGIN = new URL(API_URL).origin;

/** Web UI'ın public klasöründeki hazır ürün görselleri (/images/...) buradan gelir */
export const ASSET_URL = (process.env.EXPO_PUBLIC_ASSET_URL ?? `${fallbackHost}:5173`).replace(/\/$/, '');
