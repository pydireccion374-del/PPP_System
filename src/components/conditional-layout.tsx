
import { AppLayout } from './app-layout';

// This component is now a Server Component responsible for protecting routes.
export async function ConditionalLayout({ children }: { children: React.ReactNode }) {
  // Authentication is removed, so we directly render the AppLayout.
  return <AppLayout>{children}</AppLayout>;
}
