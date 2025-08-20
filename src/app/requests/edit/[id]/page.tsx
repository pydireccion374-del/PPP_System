
import { RequestForm } from '@/components/request-form';
import { getRequestById, getCurrentUser, getAreas, getProjects } from '@/lib/data';
import { notFound } from 'next/navigation';
import { accountingAccounts } from '@/lib/accounting-data';

export default async function EditRequestPage({ params }: { params: { id: string } }) {
  const [request, currentUser, areas, projects, accounts] = await Promise.all([
    getRequestById(params.id),
    getCurrentUser(),
    getAreas(),
    getProjects(),
    Promise.resolve(accountingAccounts)
  ]);

  if (!request) {
    notFound();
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
