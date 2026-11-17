import { Suspense } from 'react';
import { getProjects, getAreas } from '@/lib/data';
import { accountingAccounts } from '@/lib/accounting-data';
import { ProjectsClient } from '@/components/projects-client';
import { Skeleton } from '@/components/ui/skeleton';

export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
  const [projects, areas] = await Promise.all([getProjects(), getAreas()]);

  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <ProjectsClient
        initialProjects={projects}
        initialAreas={areas}
        accountingAccounts={accountingAccounts}
      />
    </Suspense>
  );
}
