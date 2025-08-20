import { RequestForm } from '@/components/request-form';
import { getCurrentUser, getAreas, getProjects } from '@/lib/data';
import { accountingAccounts } from '@/lib/accounting-data';


export default async function NewRequestPage({ searchParams }: { searchParams: { area?: string } }) {
  const [currentUser, areas, allProjects, accounts] = await Promise.all([
    getCurrentUser(),
    getAreas(),
    getProjects(),
    Promise.resolve(accountingAccounts)
  ]);
  
  const areaFromQuery = searchParams?.area;
  
  return (
    <div className="max-w-4xl mx-auto">
      <RequestForm 
        currentUser={currentUser} 
        areaFromQuery={areaFromQuery} 
        areas={areas}
        allProjects={allProjects}
        accountingAccounts={accounts}
      />
    </div>
  );
}
