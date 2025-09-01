

'use client';

import { useMemo, useState, useEffect } from 'react';
import { PlusCircle, CheckCircle, Hourglass, XCircle, Files, FileSearch, BadgeCheck, DollarSign, CalendarOff, Wrench, PiggyBank, FilterX, Calendar } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { RequestList } from '@/components/request-list';
import { getRequests, getMonthlyHistoricalData, getCurrentUser, getProjects, getAreas } from '@/lib/data';
import type { BudgetRequest, AreaDetails, Project, User } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HistoricalChart } from '@/components/historical-chart';
import { StatusDistributionChart } from '@/components/status-distribution-chart';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

export default function RequestsPage() {
    const [allRequests, setAllRequests] = useState<BudgetRequest[]>([]);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [allProjects, setAllProjects] = useState<Project[]>([]);
    const [allAreas, setAllAreas] = useState<AreaDetails[]>([]);
    const [historicalData, setHistoricalData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const yearFilter = searchParams.get('year') || new Date().getFullYear().toString();
    const areaFilter = searchParams.get('area') || 'all';

    useEffect(() => {
        async function fetchData() {
            setIsLoading(true);
            const [requests, user, projects, areas] = await Promise.all([
                getRequests(),
                getCurrentUser(),
                getProjects(),
                getAreas()
            ]);
            setAllRequests(requests);
            setCurrentUser(user);
            setAllProjects(projects);
            setAllAreas(areas);
            setIsLoading(false);
        }
        fetchData();
    }, []);

    useEffect(() => {
        if (!isLoading) {
            async function fetchChartData() {
                const data = await getMonthlyHistoricalData(
                    areaFilter === 'all' ? undefined : areaFilter,
                    yearFilter === 'all' ? undefined : parseInt(yearFilter)
                );
                setHistoricalData(data);
            }
            fetchChartData();
        }
    }, [isLoading, areaFilter, yearFilter]);

    const filteredRequests = useMemo(() => {
        return allRequests.filter(r => {
            const requestYear = new Date(r.createdAt).getFullYear().toString();
            const yearMatch = yearFilter === 'all' || requestYear === yearFilter;
            const areaMatch = areaFilter === 'all' || r.area === areaFilter;
            return yearMatch && areaMatch && r.status !== 'Archived';
        });
    }, [allRequests, yearFilter, areaFilter]);

    const summaryStats = useMemo(() => {
        const activeRequests = filteredRequests;
        const projectsForFilter = allProjects.filter(p => 
            (yearFilter === 'all' || p.year?.toString() === yearFilter) &&
            (areaFilter === 'all' || p.area === areaFilter)
        );

        const totalAssignedBudget = projectsForFilter.reduce((sum, p) => sum + (p.assignedAmount ?? 0), 0);
        const totalAmountRequested = activeRequests.reduce((sum, r) => sum + r.amount, 0);
        const totalAmountApproved = activeRequests
            .filter(r => r.status === 'Approved')
            .reduce((sum, r) => sum + (r.approvedAmount ?? r.amount), 0);

        const statusDistributionData = [
            { name: 'Aprobadas', value: totalAmountApproved, fill: 'hsl(var(--color-approved))' },
            { name: 'Pendientes', value: activeRequests.filter(r => r.status === 'Pending').reduce((sum, r) => sum + r.amount, 0), fill: 'hsl(var(--color-pending))' },
            { name: 'En revisión', value: activeRequests.filter(r => r.status === 'En revisión').reduce((sum, r) => sum + r.amount, 0), fill: 'hsl(var(--color-in-review))' },
            { name: 'Rechazadas', value: activeRequests.filter(r => r.status === 'Rejected').reduce((sum, r) => sum + r.amount, 0), fill: 'hsl(var(--color-rejected))' },
            { name: 'Modificación', value: activeRequests.filter(r => r.status === 'Modificación').reduce((sum, r) => sum + r.amount, 0), fill: 'hsl(var(--color-modification))' },
        ].filter(item => item.value > 0);

        return {
            totalRequests: activeRequests.length,
            approvedRequestsCount: activeRequests.filter(r => r.status === 'Approved').length,
            pendingRequestsCount: activeRequests.filter(r => r.status === 'Pending').length,
            rejectedRequestsCount: activeRequests.filter(r => r.status === 'Rejected').length,
            inReviewRequestsCount: activeRequests.filter(r => r.status === 'En revisión').length,
            modificationRequestsCount: activeRequests.filter(r => r.status === 'Modificación').length,
            totalAssignedBudget,
            totalAmountRequested,
            totalAmountApproved,
            statusDistributionData,
        };
    }, [filteredRequests, allProjects, yearFilter, areaFilter]);

    const createQueryString = (name: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value === 'all' || !value) {
            params.delete(name);
        } else {
            params.set(name, value);
        }
        return params.toString();
    };

    const filtersAreActive = searchParams.get('area') || searchParams.get('status') || searchParams.get('q') || searchParams.get('sort');


    if (isLoading) {
        return (
             <div className="flex flex-col gap-6">
                <Skeleton className="h-12 w-1/3" />
                <div className="grid gap-4 md:grid-cols-3">
                    {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
                </div>
                 <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
                    {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
                </div>
                 <Skeleton className="h-96 w-full" />
             </div>
        )
    }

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
                <div className="text-2xl font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(summaryStats.totalAssignedBudget)}</div>
                <p className="text-xs text-muted-foreground">
                    Suma de todos los proyectos ({yearFilter === 'all' ? 'Todos los años' : `Año ${yearFilter}`})
                </p>
            </CardContent>
        </Card>
        <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monto Total Solicitado</CardTitle>
                <DollarSign className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(summaryStats.totalAmountRequested)}</div>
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
                <div className="text-2xl font-bold text-green-500">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(summaryStats.totalAmountApproved)}</div>
                 <p className="text-xs text-muted-foreground">
                    Suma de todas las solicitudes aprobadas.
                </p>
            </CardContent>
        </Card>
       </div>
       
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Link href={`${pathname}?${createQueryString('status', 'all')}`} scroll={false} className="block">
          <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Solicitudes</CardTitle>
                  <Files className="h-6 w-6 text-primary" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold text-primary">{summaryStats.totalRequests}</div>
              </CardContent>
          </Card>
        </Link>
        <Link href={`${pathname}?${createQueryString('status', 'Approved')}`} scroll={false} className="block">
          <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Aprobadas</CardTitle>
                  <CheckCircle className="h-6 w-6 text-green-500" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold text-green-500">{summaryStats.approvedRequestsCount}</div>
              </CardContent>
          </Card>
        </Link>
        <Link href={`${pathname}?${createQueryString('status', 'En revisión')}`} scroll={false} className="block">
          <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">En Revisión</CardTitle>
                  <FileSearch className="h-6 w-6 text-yellow-500" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold text-yellow-500">{summaryStats.inReviewRequestsCount}</div>
              </CardContent>
          </Card>
        </Link>
        <Link href={`${pathname}?${createQueryString('status', 'Pending')}`} scroll={false} className="block">
          <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
                  <Hourglass className="h-6 w-6 text-gray-500" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold text-gray-500">{summaryStats.pendingRequestsCount}</div>
              </CardContent>
          </Card>
        </Link>
        <Link href={`${pathname}?${createQueryString('status', 'Modificación')}`} scroll={false} className="block">
          <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Modificación</CardTitle>
                  <Wrench className="h-6 w-6 text-orange-500" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold text-orange-500">{summaryStats.modificationRequestsCount}</div>
              </CardContent>
          </Card>
        </Link>
        <Link href={`${pathname}?${createQueryString('status', 'Rejected')}`} scroll={false} className="block">
          <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Rechazadas</CardTitle>
                  <XCircle className="h-6 w-6 text-red-500" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold text-red-500">{summaryStats.rejectedRequestsCount}</div>
              </CardContent>
          </Card>
        </Link>
      </div>
      
      <Tabs defaultValue="standard" className="w-full">
        <div className="flex items-center justify-between flex-wrap gap-4">
            <TabsList>
                <TabsTrigger value="standard">Solicitudes de POA</TabsTrigger>
                <TabsTrigger value="off-schedule">Fuera de POA</TabsTrigger>
            </TabsList>
            {filtersAreActive && (
                 <Button asChild variant="outline" size="sm">
                    <Link href="/requests" scroll={false}>
                        <FilterX className="mr-2 h-4 w-4" />
                        Borrar Filtros
                    </Link>
                </Button>
            )}
        </div>
        <TabsContent value="standard" className="mt-4">
            <Card>
                <CardHeader>
                    <CardTitle>Solicitudes de POA</CardTitle>
                    <CardDescription>Filtre y ordene todas las solicitudes enviadas dentro de la programación financiera.</CardDescription>
                </CardHeader>
                <CardContent>
                    <RequestList requests={filteredRequests} currentUser={currentUser} areas={allAreas} searchParams={Object.fromEntries(searchParams.entries())} type="standard" />
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="off-schedule" className="mt-4">
            <Card>
                <CardHeader>
                    <CardTitle>Solicitudes de Proyectos Fuera de POA</CardTitle>
                    <CardDescription>Filtre y ordene todas las solicitudes para proyectos no incluidos en la programación financiera inicial.</CardDescription>
                </CardHeader>
                <CardContent>
                    <RequestList requests={filteredRequests} currentUser={currentUser} areas={allAreas} searchParams={Object.fromEntries(searchParams.entries())} type="off-schedule" />
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>


      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
            <CardHeader>
                <CardTitle>Distribución de Presupuesto por Estado</CardTitle>
                <CardDescription>Comparación de los montos totales por estado de solicitud.</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
                <StatusDistributionChart data={summaryStats.statusDistributionData} />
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
