import { Suspense } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { RequestList } from '@/components/request-list';
import { getRequests, getCurrentUser } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function TrashPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const [resolvedSearchParams, allRequests, currentUser] = await Promise.all([
    searchParams,
    getRequests(),
    getCurrentUser(),
  ]);
  const archivedRequests = allRequests.filter((r) => r.status === 'Archived');
  const yearParam = resolvedSearchParams?.year;
  const backHref = yearParam ? `/requests?year=${encodeURIComponent(yearParam)}` : '/requests';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-headline">
            Papelera de Reciclaje
          </h1>
          <p className="text-muted-foreground">
            Aquí se muestran las solicitudes que han sido archivadas. Puede abrirlas para
            restaurarlas o eliminarlas permanentemente.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href={backHref}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Solicitudes
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Solicitudes Archivadas</CardTitle>
          <CardDescription>
            Estas solicitudes se encuentran en la papelera y no contabilizan dentro del presupuesto
            comprometido activo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={null}>
            <RequestList
              requests={archivedRequests}
              currentUser={currentUser}
              disableStatusFilter={true}
            />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}

