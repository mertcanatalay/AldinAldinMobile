import { QueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      // 4xx hatalarını tekrar deneme (yetki / bulunamadı)
      retry: (count, error) => !(isAxiosError(error) && (error.response?.status ?? 0) < 500 && error.response) && count < 2,
    },
  },
});
