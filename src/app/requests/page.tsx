

import { PlusCircle, CheckCircle, Hourglass, XCircle, Files, FileSearch, BadgeCheck, AlertCircle, DollarSign, CalendarOff, Wrench, PiggyBank, FilterX } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { RequestList } from '@/components/request-list';
import { getRequests, getMonthlyHistoricalData, getCurrentUser, getProjects, getAreas } from '@/lib/data';
import type { BudgetRequest } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HistoricalChart } from '@/components/historical-chart';
import { StatusDistributionChart } from '@/components/status-distribution-chart';

export default async function RequestsPage({ searchParams }: { searchParams?: { [key: string]: string | string[] | undefined } }) {
  const [allRequests, currentUser, allProjects, allAreas] = await Promise.all([
    getRequests(),
    getCurrentUser(),
    getProjects(),
    getAreas()
  ]);

  const areaFilter = typeof searchParams?.area === 'string' ? searchParams.area : 'all';
    
  const activeRequests = allRequests.filter(r => r.status !== 'Archived');
  const offScheduleRequestsExist = activeRequests.some(r => r.offSchedule);
  const standardRequestsExist = activeRequests.some(r => !r.offSchedule);

  const historicalData = await getMonthlyHistoricalData(areaFilter === 'all' ? undefined : areaFilter);

  const totalRequests = activeRequests.length;
  const approvedRequestsCount = activeRequests.filter(r => r.status === 'Approved').length;
  const pendingRequestsCount = activeRequests.filter(r => r.status === 'Pending').length;
  const rejectedRequestsCount = activeRequests.filter(r => r.status === 'Rejected').length;
  const inReviewRequestsCount = activeRequests.filter(r => r.status === 'En revisión').length;
  const modificationRequestsCount = activeRequests.filter(r => r.status === 'Modificación').length;
  
  const totalAmountRequested = activeRequests.reduce((sum, r) => sum + r.amount, 0);
  
  const totalAmountApproved = activeRequests
    .filter(r => r.status === 'Approved')
    .reduce((sum, r) => sum + (r.approvedAmount ?? r.amount), 0);
    
  const totalAmountPending = activeRequests
    .filter(r => r.status === 'Pending')
    .reduce((sum, r) => sum + r.amount, 0);
    
  const totalAmountInReview = activeRequests
    .filter(r => r.status === 'En revisión')
    .reduce((sum, r) => sum + r.amount, 0);

  const totalAmountRejected = activeRequests
    .filter(r => r.status === 'Rejected')
    .reduce((sum, r) => sum + r.amount, 0);
    
  const totalAmountModification = activeRequests
    .filter(r => r.status === 'Modificación')
    .reduce((sum, r) => sum + r.amount, 0);


    const statusDistributionData = [
        { name: 'Aprobadas', value: totalAmountApproved, fill: 'hsl(var(--color-approved))' },
        { name: 'Pendientes', value: totalAmountPending, fill: 'hsl(var(--color-pending))' },
        { name: 'En revisión', value: totalAmountInReview, fill: 'hsl(var(--color-in-review))' },
        { name: 'Rechazadas', value: totalAmountRejected, fill: 'hsl(var(--color-rejected))' },
        { name: 'Modificación', value: totalAmountModification, fill: 'hsl(var(--color-modification))' },
    ].filter(item => item.value > 0);
    
    const projectsForArea = areaFilter === 'all' 
      ? allProjects 
      : allProjects.filter(p => p.area === areaFilter);
      
    const totalAssignedBudget = projectsForArea.reduce((sum, p) => sum + (p.assignedAmount ?? 0), 0);
    
    const filtersAreActive = searchParams ? Object.keys(searchParams).length > 0 : false;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-artifex font-bold tracking-tight">Dashboard Principal</h1>
          <p className="text-muted-foreground">
            Vea, gestione y dé seguimiento a todas las solicitudes de presupuesto.
          </p>
        </div>
        <div className="flex gap-2">
            <Button asChild>
                <Link href="/requests/new">
                    <PlusCircle />
                    Nueva Solicitud
                </Link>
            </Button>
            <Button asChild variant="outline">
                 <Link href="/requests/new-off-schedule">
                    <CalendarOff />
                    Proyecto Fuera de POA
                </Link>
            </Button>
        </div>
      </div>

       <div className="grid gap-4 md:grid-cols-3">
         <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Presupuesto Total Asignado</CardTitle>
                <PiggyBank className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(totalAssignedBudget)}</div>
                <p className="text-xs text-muted-foreground">
                    Suma de todos los proyectos
                </p>
            </CardContent>
        </Card>
        <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monto Total Solicitado</CardTitle>
                <DollarSign className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(totalAmountRequested)}</div>
                 <p className="text-xs text-muted-foreground">
                    Total de todas las solicitudes activas.
                </p>
            </CardContent>
        </Card>
        <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monto Total Aprobado</CardTitle>
                <BadgeCheck className="h-6 w-6 text-green-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-green-500">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(totalAmountApproved)}</div>
                 <p className="text-xs text-muted-foreground">
                    Suma de todas las solicitudes aprobadas.
                </p>
            </CardContent>
        </Card>
       </div>
       
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Link href="/requests" scroll={false} className="block">
          <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Solicitudes</CardTitle>
                  <Files className="h-6 w-6 text-primary" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold text-primary">{totalRequests}</div>
              </CardContent>
          </Card>
        </Link>
        <Link href="/requests?status=Approved" scroll={false} className="block">
          <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Aprobadas</CardTitle>
                  <CheckCircle className="h-6 w-6 text-green-500" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold text-green-500">{approvedRequestsCount}</div>
              </CardContent>
          </Card>
        </Link>
        <Link href="/requests?status=En+revisión" scroll={false} className="block">
          <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">En Revisión</CardTitle>
                  <FileSearch className="h-6 w-6 text-yellow-500" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold text-yellow-500">{inReviewRequestsCount}</div>
              </CardContent>
          </Card>
        </Link>
        <Link href="/requests?status=Pending" scroll={false} className="block">
          <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
                  <Hourglass className="h-6 w-6 text-gray-500" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold text-gray-500">{pendingRequestsCount}</div>
              </CardContent>
          </Card>
        </Link>
        <Link href="/requests?status=Modificación" scroll={false} className="block">
          <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Modificación</CardTitle>
                  <Wrench className="h-6 w-6 text-orange-500" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold text-orange-500">{modificationRequestsCount}</div>
              </CardContent>
          </Card>
        </Link>
        <Link href="/requests?status=Rejected" scroll={false} className="block">
          <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Rechazadas</CardTitle>
                  <XCircle className="h-6 w-6 text-red-500" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold text-red-500">{rejectedRequestsCount}</div>
              </CardContent>
          </Card>
        </Link>
      </div>
      
      <div className="grid grid-cols-1 gap-6">
        {standardRequestsExist && (
          <Card>
              <CardHeader className="flex flex-row items-start justify-between">
                <div>
                  <CardTitle>Solicitudes Dentro de Programación</CardTitle>
                  <CardDescription>Filtre y ordene todas las solicitudes enviadas dentro de la programación financiera.</CardDescription>
                </div>
                {filtersAreActive && (
                   <Button asChild variant="outline" size="sm">
                      <Link href="/requests" scroll={false}>
                          <FilterX className="mr-2 h-4 w-4" />
                          Borrar Filtros
                      </Link>
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                  <RequestList requests={activeRequests} currentUser={currentUser} areas={allAreas} searchParams={searchParams} type="standard" />
              </CardContent>
          </Card>
        )}
        
        {offScheduleRequestsExist && (
          <Card>
              <CardHeader className="flex flex-row items-start justify-between">
                  <div>
                    <CardTitle>Solicitudes de Proyectos Fuera de POA</CardTitle>
                    <CardDescription>Filtre y ordene todas las solicitudes para proyectos no incluidos en la programación financiera inicial.</CardDescription>
                  </div>
                  {filtersAreActive && (
                    <Button asChild variant="outline" size="sm">
                        <Link href="/requests" scroll={false}>
                            <FilterX className="mr-2 h-4 w-4" />
                            Borrar Filtros
                        </Link>
                    </Button>
                 )}
              </CardHeader>
              <CardContent>
                  <RequestList requests={activeRequests} currentUser={currentUser} areas={allAreas} searchParams={searchParams} type="off-schedule" />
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
                    <CardTitle>Datos Históricos Generales (Mensual)</CardTitle>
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
