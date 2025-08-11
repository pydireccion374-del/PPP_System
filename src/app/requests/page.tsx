import { PlusCircle } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { RequestList } from '@/components/request-list';
import { getRequests } from '@/lib/data';
import type { BudgetRequest } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function RequestsPage() {
  const requests: BudgetRequest[] = getRequests();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-headline">Solicitudes de Presupuesto</h1>
          <p className="text-muted-foreground">
            Vea, gestione y dé seguimiento a todas las solicitudes de presupuesto.
          </p>
        </div>
        <Button asChild>
          <Link href="/requests/new">
            <PlusCircle />
            Nueva Solicitud
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>Todas las Solicitudes</CardTitle>
            <CardDescription>Filtre y ordene todas las solicitudes enviadas.</CardDescription>
        </CardHeader>
        <CardContent>
            <RequestList requests={requests} />
        </CardContent>
      </Card>
    </div>
  );
}
