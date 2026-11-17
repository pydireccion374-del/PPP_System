import { Suspense } from 'react';
import { getRequests, getCurrentUser, getProjects, getAreas } from '@/lib/data';
import { RequestsDashboardClient } from '@/components/requests-dashboard-client';
import { Skeleton } from '@/components/ui/skeleton';

export const dynamic = 'force-dynamic';

export default async function RequestsPage() {
  const [requests, currentUser, projects, areas] = await Promise.all([
    getRequests(),
    getCurrentUser(),
    getProjects(),
    getAreas(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <Skeleton className="h-12 w-1/3" />
          <div className="grid gap-4 md:grid-cols-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      }
    >
      <RequestsDashboardClient
        initialRequests={requests}
        initialProjects={projects}
        initialAreas={areas}
        currentUser={currentUser}
      />
    </Suspense>
  );
}
