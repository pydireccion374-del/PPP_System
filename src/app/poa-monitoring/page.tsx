import { Suspense } from 'react';
import { getAreas, getPoaMonitoringData, getProjects } from '@/lib/data';
import { PoaMonitoringClient } from '@/components/poa/poa-monitoring-client';
import { Skeleton } from '@/components/ui/skeleton';

export const dynamic = 'force-dynamic';

export default async function PoaMonitoringPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const currentYear = new Date().getFullYear();
  const yearFilter = resolvedSearchParams.year || currentYear.toString();
  const parsedYear = parseInt(yearFilter, 10);
  const selectedYear = yearFilter === 'all' || Number.isNaN(parsedYear) ? currentYear : parsedYear;

  const [projects, areas, monitoringRecords] = await Promise.all([
    getProjects(),
    getAreas(),
    getPoaMonitoringData(selectedYear),
  ]);

  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-4 w-2/3" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {[...Array(7)].map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      }
    >
      <PoaMonitoringClient
        key={yearFilter}
        initialProjects={projects}
        initialAreas={areas}
        initialMonitoringRecords={monitoringRecords}
        selectedYear={selectedYear}
        yearFilter={yearFilter}
      />
    </Suspense>
  );
}