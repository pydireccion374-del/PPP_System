import { getRequestById, getCurrentUser } from '@/lib/data';
import { notFound } from 'next/navigation';
import { RequestDetailsSheet } from '@/components/request-details-sheet';

export const dynamic = 'force-dynamic';

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [request, currentUser] = await Promise.all([
    getRequestById(decodeURIComponent(id)),
    getCurrentUser(),
  ]);

  if (!request) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto">
      <RequestDetailsSheet request={request} currentUser={currentUser} isPage />
    </div>
  );
}
