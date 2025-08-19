
import { RequestForm } from '@/components/request-form';
import { getRequestById, getCurrentUser } from '@/lib/data';
import { notFound } from 'next/navigation';

export default async function EditRequestPage({ params }: { params: { id: string } }) {
  const request = await getRequestById(params.id);
  const currentUser = await getCurrentUser();

  if (!request || !currentUser) {
    notFound();
  }

  // Allow editing if:
  // 1. The status is 'Modificación' and the current user is the requester.
  // 2. The current user is an admin.
  const canEdit =
    (request.status === 'Modificación' && request.requester.email === currentUser.email) ||
    currentUser.role === 'admin';

  if (!canEdit) {
      // Instead of 404, maybe redirect to request page with an error message?
      // For now, notFound is fine.
      notFound();
  }


  return (
    <div className="max-w-4xl mx-auto">
      <RequestForm request={request} />
    </div>
  );
}
