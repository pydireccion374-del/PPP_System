import { OffScheduleRequestForm } from '@/components/off-schedule-request-form';
import { getCurrentUser, getAreas, getProjects, getRequestById } from '@/lib/data';
import { accountingAccounts } from '@/lib/accounting-data';

export const dynamic = 'force-dynamic';

export default async function NewOffScheduleRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ area?: string; year?: string; cloneFrom?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const cloneId = resolvedSearchParams?.cloneFrom;

  const [currentUser, areas, allProjects, accounts, clonedRequest] = await Promise.all([
    getCurrentUser(),
    getAreas(),
    getProjects(),
    Promise.resolve(accountingAccounts),
    cloneId ? getRequestById(cloneId) : Promise.resolve(null),
  ]);

  const areaFromQuery = resolvedSearchParams?.area;
  const yearFromQuery = resolvedSearchParams?.year;

  return (
    <div className="max-w-4xl mx-auto">
      <OffScheduleRequestForm
        clonedRequest={clonedRequest || undefined}
        currentUser={currentUser}
        areaFromQuery={areaFromQuery}
        yearFromQuery={yearFromQuery}
        areas={areas}
        allProjects={allProjects}
        accountingAccounts={accounts}
      />
    </div>
  );
}

