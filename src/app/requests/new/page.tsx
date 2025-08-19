import { RequestForm } from '@/components/request-form';
import { getCurrentUser } from '@/lib/data';

export default async function NewRequestPage({ searchParams }: { searchParams: { area?: string } }) {
  const currentUser = await getCurrentUser();
  const areaFromQuery = searchParams?.area;
  
  return (
    <div className="max-w-4xl mx-auto">
      <RequestForm currentUser={currentUser} areaFromQuery={areaFromQuery} />
    </div>
  );
}
