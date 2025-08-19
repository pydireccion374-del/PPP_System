
import { PlusCircle, CheckCircle, Hourglass, XCircle, Files, FileSearch, BadgeCheck, DollarSign, CalendarOff, Wrench, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { RequestList } from '@/components/request-list';
import { getRequests, getMonthlyHistoricalData, getCurrentUser, getAreas } from '@/lib/data';
import type { BudgetRequest } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HistoricalChart } from '@/components/historical-chart';
import { StatusDistributionChart } from '@/components/status-distribution-chart';

export default async function AreaDashboardPage({ params }: { params: { areaName: string } }) {
  const decodedAreaName = decodeURIComponent(params.areaName);
  
  const allAreas = await getAreas();
  const areaExists = allAreas.some(area => area.name === decodedAreaName);
  if (!areaExists) {
    notFound();
  }

  const [allRequests, currentUser] = await Promise.all([
    getRequests(), // Get all requests
    getCurrentUser()
  ]);

  // Filter requests for the specific area in the component
  const requestsForArea = allRequests.filter(r => r.area === decodedAreaName);
  const requests = requestsForArea.filter(r => r.status !== 'Archived');


  const standardRequests = requests.filter(r => !r.offSchedule);
  const offScheduleRequests = requests.filter(r => r.offSchedule);

  const historicalData = await getMonthlyHistoricalData(decodedAreaName);

  const totalRequests = requests.length;
  const approvedRequestsCount = requests.filter(r => r.status === 'Approved').length;
  const pendingRequestsCount = requests.filter(r => r.status === 'Pending').length;
  const rejectedRequestsCount = requests.filter(r => r.status === 'Rejected').length;
  const inReviewRequestsCount = requests.filter(r => r.status === 'En revisión').length;
  const modificationRequestsCount = requests.filter(r => r.status === 'Modificación').length;
  
  const totalAmountRequested = requests.reduce((sum, r) => sum + r.amount, 0);
  
  const totalAmountApproved = requests
    .filter(r => r.status === 'Approved')
    .reduce((sum, r) => sum + (r.approvedAmount ?? r.amount), 0);
    
  const totalAmountPending = requests
    .filter(r => r.status === 'Pending')
    .reduce((sum, r) => sum + r.amount, 0);
    
  const totalAmountInReview = requests
    .filter(r => r.status === 'En revisión')
    .reduce((sum, r) => sum + r.amount, 0);

  const totalAmountRejected = requests
    .filter(r => r.status === 'Rejected')
    .reduce((sum, r) => sum + r.amount, 0);
    
  const totalAmountModification = requests
    .filter(r => r.status === 'Modificación')
    .reduce((sum, r) => sum + r.amount, 0);


    const statusDistributionData = [
        { name: 'Aprobadas', value: totalAmountApproved, fill: 'hsl(var(--color-approved))' },
        { name: 'Pendientes', value: totalAmountPending, fill: 'hsl(var(--color-pending))' },
        { name: 'En revisión', value: totalAmountInReview, fill: 'hsl(var(--color-in-review))' },
        { name: 'Rechazadas', value: totalAmountRejected, fill: 'hsl(var(--color-rejected))' },
        { name: 'Modificación', value: totalAmountModification, fill: 'hsl(var(--color-modification))' },
    ].filter(item => item.value > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-artifex font-bold tracking-tight">Dashboard: {decodedAreaName}</h1>
          <p className="text-muted-foreground">
            Vea y gestione las solicitudes de presupuesto para esta área.
          </p>
        </div>
        <div className="flex gap-2">
            <Button asChild>
                <Link href={`/requests/new?area=${encodeURIComponent(decodedAreaName)}`}>
                    <PlusCircle />
                    Nueva Solicitud
                </Link>
            </Button>
            <Button asChild variant="outline">
                 <Link href={`/requests/new-off-schedule?area=${encodeURIComponent(decodedAreaName)}`}>
                    <CalendarOff />
                    Proyecto Fuera de POA
                </Link>
            </Button>
            <Button asChild variant="secondary">
                <Link href="/requests">
                    <LayoutDashboard />
                    Volver al Dashboard Principal
                </Link>
            </Button>
        </div>
      </div>

       <div className="grid gap-4 md:grid-cols-2">
         <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monto Total Solicitado</CardTitle>
                <DollarSign className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(totalAmountRequested)}</div>
            </CardContent>
        </Card>
        <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monto Total Aprobado</CardTitle>
                <BadgeCheck className="h-6 w-6 text-green-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-green-500">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(totalAmountApproved)}</div>
            </CardContent>
        </Card>
       </div>
       
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Solicitudes</CardTitle>
                <Files className="h-6 w-6 text-primary" />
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
                <div className="text-2xl font-bold text-green-500">{approvedRequestsCount}</div>
            </CardContent>
        </Card>
         <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">En Revisión</CardTitle>
                <FileSearch className="h-6 w-6 text-yellow-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-yellow-500">{inReviewRequestsCount}</div>
            </CardContent>
        </Card>
        <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
                <Hourglass className="h-6 w-6 text-gray-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-gray-500">{pendingRequestsCount}</div>
            </CardContent>
        </Card>
         <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Modificación</CardTitle>
                <Wrench className="h-6 w-6 text-orange-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-orange-500">{modificationRequestsCount}</div>
            </CardContent>
        </Card>
        <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Rechazadas</CardTitle>
                <XCircle className="h-6 w-6 text-red-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-red-500">{rejectedRequestsCount}</div>
            </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Solicitudes Dentro de Programación</CardTitle>
                <CardDescription>Filtre y ordene todas las solicitudes enviadas dentro de la programación financiera.</CardDescription>
            </CardHeader>
            <CardContent>
                <RequestList requests={standardRequests} currentUser={currentUser} disableAreaFilter={true} />
            </CardContent>
        </Card>
        
        {offScheduleRequests.length > 0 && (
          <Card>
              <CardHeader>
                  <CardTitle>Solicitudes de Proyectos Fuera de POA</CardTitle>
                  <CardDescription>Filtre y ordene todas las solicitudes para proyectos no incluidos en la programación financiera inicial.</CardDescription>
              </CardHeader>
              <CardContent>
                  <RequestList requests={offScheduleRequests} currentUser={currentUser} disableAreaFilter={true} />
              </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             <Card>
                <CardHeader>
                    <CardTitle>Distribución de Presupuesto por Estado</CardTitle>
                    <CardDescription>Comparación de los montos totales por estado de solicitud.</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                    <StatusDistributionChart data={statusDistributionData} />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Datos Históricos del Área (Mensual)</CardTitle>
                    <CardDescription>Montos solicitados vs. aprobados en los últimos meses.</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                    <HistoricalChart data={historicalData} />
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
