# AldinAldin Mobile

AldinAldin pazaryerinin iOS / Android uygulaması, yalnızca **alıcılar** için (satıcı paneli web'de: [AldinAldinUI](https://github.com/mertcanatalay/AldinAldinUI)). Backend'i [AldinAldinAPI](https://github.com/mertcanatalay/AldinAldinAPI). Hesap, sepet ve favoriler web uygulamasıyla ortaktır.

Expo 58 · React Native 0.88 · expo-router · TanStack Query · zustand · react-hook-form + zod · SignalR · expo-secure-store

```bash
npm install
npx expo start        # Expo Go, iOS simülatörü veya Android emülatörü
npm run typecheck     # tsc --noEmit
npm run lint          # expo lint
```

## API adresi

`.env.example` dosyasını `.env` olarak kopyalayıp `EXPO_PUBLIC_API_URL` değerini girin. Telefonda ya da emülatörde `localhost` bilgisayarınızı göstermez:

| Cihaz | Adres |
| --- | --- |
| iOS simülatörü | `http://localhost:5084/api` |
| Android emülatörü | `http://10.0.2.2:5084/api` |
| Gerçek cihaz (Expo Go) | `http://<bilgisayarın-yerel-IP'si>:5084/api` |

## Klasör yapısı

```
src/
├── app/                 Ekranlar (expo-router, dosya tabanlı yönlendirme)
│   ├── (tabs)/          Ana sayfa (katalog), kategoriler, favoriler, sepet, hesabım
│   ├── product/[id]     Ürün detayı, yorumlar
│   ├── category/[id]    Kategori ürünleri
│   ├── orders/          Siparişler (sekmeler + sayılar), sipariş detayı, kargo takibi, iade talebi
│   ├── returns.tsx      İadelerim
│   ├── filter.tsx       Katalog filtreleri
│   └── checkout, addresses, cards, login, register, forgot-password, order-success
├── api/                 client (axios + token), endpoints, queries (TanStack Query hook'ları), types
├── store/               zustand: auth, cart, favorites (misafir), filters; useCart / useFavorites
├── components/          ui/ (Button, Card…), product/, order/, AuthLayout, RequireAuth
├── hooks/, lib/, theme/
```

## Veri yönetimi

- **Sunucu verisi** TanStack Query ile tutulur (`src/api/queries.ts`).
  - Listeler `useInfiniteQuery` ile sayfalanır ve kaydırdıkça yüklenir: katalog, yorumlar, siparişler, iadeler, favoriler.
  - Hesabım ekranındaki sipariş sayıları gibi küçük sayılar `pageSize=1` ile çekilir.
- **Yerel durum** zustand ile tutulur. Token expo-secure-store'da saklanır.
- **Favoriler**
  - Giriş yapmış alıcı: favoriler hesapta tutulur, kalpler Id listesini kullanır (`['favorites','ids']`).
  - Misafir: favoriler cihazda tutulur ve girişte hesaba aktarılır.
- **Sepet**: misafir sepeti girişte hesaba birleştirilir.
