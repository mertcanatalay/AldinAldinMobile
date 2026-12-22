import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Token'lar cihazın güvenli deposunda (iOS Keychain / Android Keystore). Web'de localStorage.
const ACCESS = 'aldinaldin.token';
const REFRESH = 'aldinaldin.refreshToken';

const isWeb = Platform.OS === 'web';

let accessToken: string | null = null;   // her istekte diske gitmemek için bellekte de tutulur

async function read(key: string) {
  return isWeb ? globalThis.localStorage?.getItem(key) ?? null : SecureStore.getItemAsync(key);
}
async function write(key: string, value: string | null) {
  if (isWeb) {
    if (value === null) globalThis.localStorage?.removeItem(key);
    else globalThis.localStorage?.setItem(key, value);
    return;
  }
  if (value === null) await SecureStore.deleteItemAsync(key);
  else await SecureStore.setItemAsync(key, value);
}

export const tokenStorage = {
  async load() {
    accessToken = await read(ACCESS);
    return accessToken;
  },
  getAccessToken: () => accessToken,
  getRefreshToken: () => read(REFRESH),
  async save(token: string, refreshToken?: string) {
    accessToken = token;
    await write(ACCESS, token);
    if (refreshToken) await write(REFRESH, refreshToken);
  },
  async clear() {
    accessToken = null;
    await Promise.all([write(ACCESS, null), write(REFRESH, null)]);
  },
};
