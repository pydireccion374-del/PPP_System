
import { getRequestById, getCurrentUser } from '@/lib/data';
import { notFound } from 'next/navigation';
import { RequestDetailsSheet } from '@/components/request-details-sheet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// This page can be used as a dedicated view in the future, 
// but for now, we can render the sheet content directly for simplicity
// in case a user lands on this URL directly.

export default async function RequestDetailPage({ params }: { params: { id: string } }) {
  const request = await getRequestById(params.id);
  const currentUser = await getCurrentUser();

  if (!request) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto">
      <RequestDetailsSheet request={request} currentUser={currentUser} isPage />
    </div>
  );
}
