import { Redirect, usePathname, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { useAuthStore } from '@/store/auth';

/** Oturum yoksa girişe yönlendirir, girişten sonra bu sayfaya döner */
export function RequireAuth({ children }: { children: ReactNode }) {
  const status = useAuthStore((s) => s.status);
  const pathname = usePathname();
  if (status !== 'authenticated') return <Redirect href={{ pathname: '/login', params: { redirect: pathname } } as Href} />;
  return <>{children}</>;
}
