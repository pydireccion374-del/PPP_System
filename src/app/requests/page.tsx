

import { PlusCircle, CheckCircle, Hourglass, XCircle, Package } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { RequestList } from '@/components/request-list';
import { getRequests, getMonthlyHistoricalData } from '@/lib/data';
import type { BudgetRequest } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HistoricalChart } from '@/components/historical-chart';

export default function RequestsPage() {
  const requests: BudgetRequest[] = getRequests();
  const historicalData = getMonthlyHistoricalData();

  const totalRequests = requests.length;
  const approvedRequests = requests.filter(r => r.status === 'Approved').length;
  const pendingRequests = requests.filter(r => r.status === 'Pending').length;
  const rejectedRequests = requests.filter(r => r.status === 'Rejected').length;
  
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
        <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Solicitudes</CardTitle>
                <Package className="h-6 w-6 text-primary" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-primary">{totalRequests}</div>
            </CardContent>
        </Card>
        <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Aprobadas</CardTitle>
                <CheckCircle className="h-6 w-6 text-green-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-green-500">{approvedRequests}</div>
            </CardContent>
        </Card>
        <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
                <Hourglass className="h-6 w-6 text-yellow-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-yellow-500">{pendingRequests}</div>
            </CardContent>
        </Card>
        <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Rechazadas</CardTitle>
                <XCircle className="h-6 w-6 text-red-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-red-500">{rejectedRequests}</div>
            </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Todas las Solicitudes</CardTitle>
                <CardDescription>Filtre y ordene todas las solicitudes enviadas.</CardDescription>
            </CardHeader>
            <CardContent>
                <RequestList requests={requests} />
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Datos Históricos Generales (Mensual)</CardTitle>
                <CardDescription>Montos solicitados vs. aprobados en los últimos meses.</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
                <HistoricalChart data={historicalData} />
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
