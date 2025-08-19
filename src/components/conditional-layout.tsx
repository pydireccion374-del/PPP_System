
'use client';

import { usePathname } from 'next/navigation';
import { AppLayout } from './app-layout';
import type { User } from '@/lib/types';

export function ConditionalLayout({ children, currentUser }: { children: React.ReactNode, currentUser: User | null }) {
  const pathname = usePathname();

  const isLoginPage = pathname === '/login';

  if (isLoginPage) {
    return <>{children}</>;
  }

  return <AppLayout currentUser={currentUser}>{children}</AppLayout>;
}
