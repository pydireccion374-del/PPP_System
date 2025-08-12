import { RequestForm } from '@/components/request-form';
import { getRequestById } from '@/lib/data';
import { notFound } from 'next/navigation';

export default function EditRequestPage({ params }: { params: { id: string } }) {
  const request = getRequestById(params.id);

  if (!request || request.status !== 'Requiere Modificación') {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto">
      <RequestForm request={request} />
    </div>
  );
}
