import { usePathname } from 'next/navigation';
import { AppLayout } from './app-layout';
import type { User } from '@/lib/types';
import { getCurrentUser } from '@/lib/data';

// Note: This component is intentionally a Server Component.
// We are not using `usePathname` here, so we don't need 'use client'.
// The path check will be handled by middleware or page-level logic if needed.
// For now, this component's primary job is to fetch the user and pass it down.
export async function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const currentUser = await getCurrentUser();

  // A simple check if we are on the login page could be done
  // via inspecting the children or route segments if this component
  // were used in a more complex routing scenario.
  // However, for this app's structure, we assume that if a user
  // is not available, we show the AppLayout which will handle redirects
  // or show a login state. The login page itself doesn't use this layout.

  // The login page has its own layout, so we don't need to check for it here.
  // We can directly render AppLayout.
  
  return <AppLayout currentUser={currentUser}>{children}</AppLayout>;
}
