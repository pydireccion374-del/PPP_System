
import { RequestForm } from '@/components/request-form';
import { getRequestById, getCurrentUser } from '@/lib/data';
import { notFound } from 'next/navigation';

export default async function EditRequestPage({ params }: { params: { id: string } }) {
  const request = await getRequestById(params.id);
  const currentUser = await getCurrentUser();

  if (!request) {
    notFound();
  }
  
  return (
    <div className="max-w-4xl mx-auto">
      <RequestForm request={request} currentUser={currentUser} />
    </div>
  );
}
