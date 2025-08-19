
import { AppLayout } from './app-layout';
import type { User } from '@/lib/types';
import { getCurrentUser } from '@/lib/data';

// Note: This component is intentionally a Server Component.
export async function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const currentUser = await getCurrentUser();

  // The login page has its own layout, so we don't need to check for it here.
  // We can directly render AppLayout and it will handle redirects internally.
  return <AppLayout currentUser={currentUser}>{children}</AppLayout>;
}
