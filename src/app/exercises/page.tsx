import { Suspense } from 'react';
import { getProjects } from '@/lib/data';
import { ExercisesClient } from '@/components/exercises-client';
import { Skeleton } from '@/components/ui/skeleton';

export const dynamic = 'force-dynamic';

export default async function ExercisesPage() {
  const projects = await getProjects();

  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <ExercisesClient initialProjects={projects} />
    </Suspense>
  );
}
