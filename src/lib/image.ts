import { API_ORIGIN, ASSET_URL } from './config';

/**
 * API'deki görsel adresini tam URL'e çevirir:
 *  - /api/files/...  -> API (SFTP'ye yüklenen fotoğraflar)
 *  - /images/...     -> web UI'ın hazır görselleri
 */
export function resolveImage(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (/^(https?:|data:|file:|blob:)/.test(url)) return url;
  if (url.startsWith('/api/')) return API_ORIGIN + url;
  return ASSET_URL + (url.startsWith('/') ? url : `/${url}`);
}
