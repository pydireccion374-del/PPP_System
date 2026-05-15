
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { RequestList } from '@/components/request-list';
import { getRequests, getCurrentUser } from '@/lib/data';
import type { BudgetRequest } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';

export default async function TrashPage() {
    const [allRequests, currentUser] = await Promise.all([getRequests(), getCurrentUser()]);
    const archivedRequests = allRequests.filter(r => r.status === 'Archived');

  return (
    <div className="flex flex-col gap-6">
       <div className="flex items-center justify-between">
            <div>
            <h1 className="text-2xl font-bold tracking-tight font-headline">Papelera de Reciclaje</h1>
            <p className="text-muted-foreground">
                Aquí se muestran las solicitudes que han sido archivadas o eliminadas.
            </p>
            </div>
            <Button asChild variant="outline">
            <Link href="/requests">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver a Solicitudes
            </Link>
            </Button>
      </div>
      
      <Card>
          <CardHeader>
              <CardTitle>Solicitudes Archivadas</CardTitle>
              <CardDescription>
                  Estas solicitudes se han movido a la papelera y no están activas.
                  {/* Se puede añadir funcionalidad para restaurar en el futuro. */}
              </CardDescription>
          </CardHeader>
          <CardContent>
              <RequestList requests={archivedRequests} currentUser={currentUser} disableStatusFilter={true} />
          </CardContent>
      </Card>
    </div>
  );
}
