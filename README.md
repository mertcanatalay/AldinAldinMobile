# AldinAldin Mobile

The iOS / Android app of the AldinAldin marketplace, for **buyers** only (the seller panel is on the web: [AldinAldinUI](https://github.com/mertcanatalay/AldinAldinUI)). Its backend is [AldinAldinAPI](https://github.com/mertcanatalay/AldinAldinAPI). The account, cart and favorites are shared with the web app.

Expo 58 · React Native 0.88 · expo-router · TanStack Query · zustand · react-hook-form + zod · SignalR · expo-secure-store

```bash
npm install
npx expo start        # Expo Go, iOS simulator or Android emulator
npm run typecheck     # tsc --noEmit
npm run lint          # expo lint
```

## API address

Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL`. On a phone or emulator, `localhost` doesn't point to your computer:

| Device | Address |
| --- | --- |
| iOS simulator | `http://localhost:5084/api` |
| Android emulator | `http://10.0.2.2:5084/api` |
| Real device (Expo Go) | `http://<your-computer's-local-IP>:5084/api` |

## Folder structure

```
src/
├── app/                 Screens (expo-router, file-based routing)
│   ├── (tabs)/          Home (catalog), categories, favorites, cart, account
│   ├── product/[id]     Product detail, reviews
│   ├── category/[id]    Category products
│   ├── orders/          Orders (tabs + counts), order detail, cargo tracking, return request
│   ├── returns.tsx      My returns
│   ├── filter.tsx       Catalog filters
│   └── checkout, addresses, cards, login, register, forgot-password, order-success
├── api/                 client (axios + token), endpoints, queries (TanStack Query hooks), types
├── store/               zustand: auth, cart, favorites (guest), filters; useCart / useFavorites
├── components/          ui/ (Button, Card…), product/, order/, AuthLayout, RequireAuth
├── hooks/, lib/, theme/
```

## Data management

- **Server data** is held by TanStack Query (`src/api/queries.ts`).
  - Lists are paged with `useInfiniteQuery` and load more as you scroll: catalog, reviews, orders, returns, favorites.
  - Small counts, such as the account screen's order counts, are fetched with `pageSize=1`.
- **Local state** is held by zustand. The token is stored in expo-secure-store.
- **Favorites**
  - Logged-in buyer: favorites are kept on the account, and the hearts use the Id list (`['favorites','ids']`).
  - Guest: favorites are kept on the device and moved to the account on login.
- **Cart**: the guest cart is merged into the account on login.
