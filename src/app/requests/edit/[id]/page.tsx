
import { RequestForm } from '@/components/request-form';
import { getRequestById, getCurrentUser } from '@/lib/data';
import { notFound } from 'next/navigation';

export default async function EditRequestPage({ params }: { params: { id: string } }) {
  const request = await getRequestById(params.id);
  const currentUser = await getCurrentUser();

  if (!request) {
    notFound();
  }

  // An admin can always edit.
  // A user can edit only if the request status is 'Modificación'.
  const canEdit = currentUser && 
    (currentUser.role === 'admin' || (request.status === 'Modificación' && request.requester.email === currentUser.email));

  if (!canEdit) {
      // Instead of 404, maybe redirect to request page with an error message?
      // For now, notFound is fine.
      notFound();
  }


  return (
    <div className="max-w-4xl mx-auto">
      <RequestForm request={request} currentUser={currentUser} />
    </div>
  );
}
