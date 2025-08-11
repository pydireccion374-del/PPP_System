import { PlusCircle, CheckCircle, Hourglass, XCircle, Package } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { RequestList } from '@/components/request-list';
import { getRequests } from '@/lib/data';
import type { BudgetRequest } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusDistributionChart } from '@/components/status-distribution-chart';

export default function RequestsPage() {
  const requests: BudgetRequest[] = getRequests();

  const totalRequests = requests.length;
  const approvedRequests = requests.filter(r => r.status === 'Approved').length;
  const pendingRequests = requests.filter(r => r.status === 'Pending').length;
  const rejectedRequests = requests.filter(r => r.status === 'Rejected').length;
  
  const approvedAmount = requests
    .filter(r => r.status === 'Approved')
    .reduce((sum, r) => sum + (r.assignedAmount ?? r.amount), 0);
  const pendingAmount = requests
    .filter(r => r.status === 'Pending')
    .reduce((sum, r) => sum + r.amount, 0);
  const rejectedAmount = requests
    .filter(r => r.status === 'Rejected')
    .reduce((sum, r) => sum + r.amount, 0);

  const chartData = [
    { name: 'Aprobadas', value: approvedAmount, fill: 'var(--color-approved)' },
    { name: 'Pendientes', value: pendingAmount, fill: 'var(--color-pending)' },
    { name: 'Rechazadas', value: rejectedAmount, fill: 'var(--color-rejected)' },
  ];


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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Solicitudes</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{totalRequests}</div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Aprobadas</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{approvedRequests}</div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
                <Hourglass className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{pendingRequests}</div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Rechazadas</CardTitle>
                <XCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{rejectedRequests}</div>
            </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-6 md:grid-cols-5">
        <Card className="md:col-span-3">
            <CardHeader>
                <CardTitle>Todas las Solicitudes</CardTitle>
                <CardDescription>Filtre y ordene todas las solicitudes enviadas.</CardDescription>
            </CardHeader>
            <CardContent>
                <RequestList requests={requests} />
            </CardContent>
        </Card>
        <Card className="md:col-span-2">
            <CardHeader>
                <CardTitle>Distribución por Presupuesto</CardTitle>
                <CardDescription>Visualización de la distribución del presupuesto por estado.</CardDescription>
            </CardHeader>
            <CardContent>
                <StatusDistributionChart data={chartData} />
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
