
import { AppLayout } from './app-layout';
import type { User } from '@/lib/types';
import { getCurrentUser } from '@/lib/data';
import LoginPage from '@/app/login/page';

// This component is now a Server Component responsible for protecting routes.
export async function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const currentUser = await getCurrentUser();

  // If there's no user, we render the LoginPage directly.
  // This prevents the main layout from even attempting to render, avoiding flashes of content or redirect loops.
  if (!currentUser) {
    return <LoginPage />;
  }

  // If there is a user, we render the AppLayout and pass the user data down.
  return <AppLayout currentUser={currentUser}>{children}</AppLayout>;
}
