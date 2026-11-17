import { RequestForm } from '@/components/request-form';
import { getRequestById, getCurrentUser, getAreas, getProjects } from '@/lib/data';
import { notFound, redirect } from 'next/navigation';
import { accountingAccounts } from '@/lib/accounting-data';

export const dynamic = 'force-dynamic';

export default async function EditRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [request, currentUser, areas, projects, accounts] = await Promise.all([
    getRequestById(decodeURIComponent(id)),
    getCurrentUser(),
    getAreas(),
    getProjects(),
    Promise.resolve(accountingAccounts),
  ]);

  if (!request) {
    notFound();
  }

  if (request.offSchedule) {
    redirect(`/requests/edit-off-schedule/${request.id}`);
  }

  return (
    <div className="max-w-4xl mx-auto">
      <RequestForm
        request={request}
        currentUser={currentUser}
        areas={areas}
        allProjects={projects}
        accountingAccounts={accounts}
      />
    </div>
  );
}
