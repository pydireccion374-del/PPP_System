
import { getRequestById } from '@/lib/data';
import { notFound } from 'next/navigation';
import { RequestDetailsSheet } from '@/components/request-details-sheet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// This page can be used as a dedicated view in the future, 
// but for now, we can render the sheet content directly for simplicity
// in case a user lands on this URL directly.

export default function RequestDetailPage({ params }: { params: { id: string } }) {
  const request = getRequestById(params.id);

  if (!request) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto">
        <Card>
            <CardHeader>
                <CardTitle>Detalle de la Solicitud</CardTitle>
            </CardHeader>
            <CardContent>
                {/* The main way to see details is via the sheet, but this provides a fallback. */}
                {/* For a more complete page, we could build out a dedicated layout here. */}
                {/* Using the sheet component directly isn't ideal but works for this scope. */}
                 <div className="p-1">
                    <RequestDetailsSheet request={request} />
                 </div>
            </CardContent>
        </Card>
    </div>
  );
}
