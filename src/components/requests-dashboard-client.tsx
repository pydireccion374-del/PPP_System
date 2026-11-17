'use client';

import { useMemo } from 'react';
import {
  PlusCircle,
  CheckCircle,
  Hourglass,
  XCircle,
  Files,
  FileSearch,
  BadgeCheck,
  DollarSign,
  CalendarOff,
  Wrench,
  PiggyBank,
  FilterX,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { RequestList } from '@/components/request-list';
import type { BudgetRequest, AreaDetails, Project, User, HistoricalData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HistoricalChart } from '@/components/historical-chart';
import { StatusDistributionChart } from '@/components/status-distribution-chart';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const MONTH_NAMES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

interface RequestsDashboardClientProps {
  initialRequests: BudgetRequest[];
  initialProjects: Project[];
  initialAreas: AreaDetails[];
  currentUser: User;
}

export function RequestsDashboardClient({
  initialRequests,
  initialProjects,
  initialAreas,
  currentUser,
}: RequestsDashboardClientProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const yearFilter = searchParams.get('year') || new Date().getFullYear().toString();
  const areaFilter = searchParams.get('area') || 'all';

  const filteredRequests = useMemo(() => {
    return initialRequests.filter((r) => {
      const requestYear = new Date(r.createdAt).getFullYear().toString();
      const yearMatch = yearFilter === 'all' || requestYear === yearFilter;
      const areaMatch = areaFilter === 'all' || r.area === areaFilter;
      return yearMatch && areaMatch && r.status !== 'Archived';
    });
  }, [initialRequests, yearFilter, areaFilter]);

  const historicalData = useMemo<HistoricalData[]>(() => {
    const monthlyData: Record<string, { requested: number; approved: number }> = {};

    filteredRequests.forEach((req) => {
      const date = new Date(req.createdAt);
      if (isNaN(date.getTime())) return;
      const monthYear = `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
      if (!monthlyData[monthYear]) {
        monthlyData[monthYear] = { requested: 0, approved: 0 };
      }
      monthlyData[monthYear].requested += req.amount;
      if (req.status === 'Approved' && req.approvedAmount) {
        monthlyData[monthYear].approved += req.approvedAmount;
      }
    });

    return Object.keys(monthlyData)
      .sort((a, b) => {
        const [monthA, yearA] = a.split(' ');
        const [monthB, yearB] = b.split(' ');
        if (yearA !== yearB) {
          return parseInt(yearA, 10) - parseInt(yearB, 10);
        }
        return MONTH_NAMES.indexOf(monthA) - MONTH_NAMES.indexOf(monthB);
      })
      .map((monthYear) => ({
        month: monthYear.split(' ')[0],
        requested: monthlyData[monthYear].requested,
        approved: monthlyData[monthYear].approved,
      }));
  }, [filteredRequests]);

  const summaryStats = useMemo(() => {
    const activeRequests = filteredRequests;
    const projectsForFilter = initialProjects.filter(
      (p) =>
        (yearFilter === 'all' || p.year?.toString() === yearFilter) &&
        (areaFilter === 'all' || p.area === areaFilter)
    );

    const totalAssignedBudget = projectsForFilter.reduce(
      (sum, p) => sum + (p.assignedAmount ?? 0),
      0
    );
    const totalAmountRequested = activeRequests.reduce((sum, r) => sum + r.amount, 0);
    const totalAmountApproved = activeRequests
      .filter((r) => r.status === 'Approved')
      .reduce((sum, r) => sum + (r.approvedAmount ?? r.amount), 0);

    const statusDistributionData = [
      { name: 'Aprobadas', value: totalAmountApproved, fill: 'hsl(var(--color-approved))' },
      {
        name: 'Pendientes',
        value: activeRequests
          .filter((r) => r.status === 'Pending')
          .reduce((sum, r) => sum + r.amount, 0),
        fill: 'hsl(var(--color-pending))',
      },
      {
        name: 'En revisión',
        value: activeRequests
          .filter((r) => r.status === 'En revisión')
          .reduce((sum, r) => sum + r.amount, 0),
        fill: 'hsl(var(--color-in-review))',
      },
      {
        name: 'Rechazadas',
        value: activeRequests
          .filter((r) => r.status === 'Rejected')
          .reduce((sum, r) => sum + r.amount, 0),
        fill: 'hsl(var(--color-rejected))',
      },
      {
        name: 'Modificación',
        value: activeRequests
          .filter((r) => r.status === 'Modificación')
          .reduce((sum, r) => sum + r.amount, 0),
        fill: 'hsl(var(--color-modification))',
      },
    ].filter((item) => item.value > 0);

    return {
      totalRequests: activeRequests.length,
      approvedRequestsCount: activeRequests.filter((r) => r.status === 'Approved').length,
      pendingRequestsCount: activeRequests.filter((r) => r.status === 'Pending').length,
      rejectedRequestsCount: activeRequests.filter((r) => r.status === 'Rejected').length,
      inReviewRequestsCount: activeRequests.filter((r) => r.status === 'En revisión').length,
      modificationRequestsCount: activeRequests.filter((r) => r.status === 'Modificación').length,
      totalAssignedBudget,
      totalAmountRequested,
      totalAmountApproved,
      statusDistributionData,
    };
  }, [filteredRequests, initialProjects, yearFilter, areaFilter]);

  const createQueryString = (name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'all' || !value) {
      params.delete(name);
    } else {
      params.set(name, value);
    }
    return params.toString();
  };

  const clearFiltersHref = useMemo(() => {
    const params = new URLSearchParams();
    const year = searchParams.get('year');
    if (year) params.set('year', year);
    const qs = params.toString();
    return qs ? `/requests?${qs}` : '/requests';
  }, [searchParams]);

  const statusFilter = searchParams.get('status') || 'all';
  const filtersAreActive =
    searchParams.get('area') ||
    searchParams.get('status') ||
    searchParams.get('q') ||
    searchParams.get('sort');

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(amount);

  const newContextQuery = useMemo(() => {
    const params = new URLSearchParams();
    const yr = searchParams.get('year');
    const ar = searchParams.get('area');
    if (yr) params.set('year', yr);
    if (ar && ar !== 'all') params.set('area', ar);
    const qs = params.toString();
    return qs ? `?${qs}` : '';
  }, [searchParams]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-artifex font-bold tracking-tight">Dashboard Principal</h1>
          <p className="text-muted-foreground">
            Vea, gestione y dé seguimiento a todas las solicitudes de presupuesto.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href={`/requests/new${newContextQuery}`}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Nueva Solicitud
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/requests/new-off-schedule${newContextQuery}`}>
              <CalendarOff className="mr-2 h-4 w-4" />
              Proyecto Fuera de POA
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-t-2 border-t-primary/60 transition-all hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Presupuesto Total Asignado
            </CardTitle>
            <PiggyBank className="h-5 w-5 text-primary/70" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              {formatCurrency(summaryStats.totalAssignedBudget)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Suma de todos los proyectos ({yearFilter === 'all' ? 'Todos los años' : `Año ${yearFilter}`})
            </p>
          </CardContent>
        </Card>
        <Card className="border-t-2 border-t-slate-400/70 transition-all hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Monto Total Solicitado
            </CardTitle>
            <DollarSign className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              {formatCurrency(summaryStats.totalAmountRequested)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Total de todas las solicitudes activas.
            </p>
          </CardContent>
        </Card>
        <Card className="border-t-2 border-t-emerald-500 transition-all hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Monto Total Aprobado
            </CardTitle>
            <BadgeCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatCurrency(summaryStats.totalAmountApproved)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Suma de todas las solicitudes aprobadas.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        <Link href={`${pathname}?${createQueryString('status', 'all')}`} scroll={false} className="block">
          <Card
            className={`transition-all hover:shadow-md hover:-translate-y-0.5 ${
              statusFilter === 'all' ? 'ring-2 ring-primary border-primary/50 bg-primary/5' : ''
            }`}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Solicitudes</CardTitle>
              <Files className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary tabular-nums">
                {summaryStats.totalRequests}
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href={`${pathname}?${createQueryString('status', 'Approved')}`} scroll={false} className="block">
          <Card
            className={`transition-all hover:shadow-md hover:-translate-y-0.5 ${
              statusFilter === 'Approved'
                ? 'ring-2 ring-emerald-500 border-emerald-500/50 bg-emerald-500/5'
                : ''
            }`}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aprobadas</CardTitle>
              <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {summaryStats.approvedRequestsCount}
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href={`${pathname}?${createQueryString('status', 'En revisión')}`} scroll={false} className="block">
          <Card
            className={`transition-all hover:shadow-md hover:-translate-y-0.5 ${
              statusFilter === 'En revisión'
                ? 'ring-2 ring-amber-500 border-amber-500/50 bg-amber-500/5'
                : ''
            }`}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Revisión</CardTitle>
              <FileSearch className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                {summaryStats.inReviewRequestsCount}
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href={`${pathname}?${createQueryString('status', 'Pending')}`} scroll={false} className="block">
          <Card
            className={`transition-all hover:shadow-md hover:-translate-y-0.5 ${
              statusFilter === 'Pending'
                ? 'ring-2 ring-slate-500 border-slate-500/50 bg-slate-500/5'
                : ''
            }`}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
              <Hourglass className="h-5 w-5 text-slate-600 dark:text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                {summaryStats.pendingRequestsCount}
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href={`${pathname}?${createQueryString('status', 'Modificación')}`} scroll={false} className="block">
          <Card
            className={`transition-all hover:shadow-md hover:-translate-y-0.5 ${
              statusFilter === 'Modificación'
                ? 'ring-2 ring-orange-500 border-orange-500/50 bg-orange-500/5'
                : ''
            }`}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Modificación</CardTitle>
              <Wrench className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400 tabular-nums">
                {summaryStats.modificationRequestsCount}
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href={`${pathname}?${createQueryString('status', 'Rejected')}`} scroll={false} className="block">
          <Card
            className={`transition-all hover:shadow-md hover:-translate-y-0.5 ${
              statusFilter === 'Rejected'
                ? 'ring-2 ring-red-500 border-red-500/50 bg-red-500/5'
                : ''
            }`}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rechazadas</CardTitle>
              <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums">
                {summaryStats.rejectedRequestsCount}
              </div>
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
              <Link href={clearFiltersHref} scroll={false}>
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
              <CardDescription>
                Filtre y ordene todas las solicitudes enviadas dentro de la programación financiera.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RequestList
                requests={filteredRequests}
                currentUser={currentUser}
                areas={initialAreas}
                searchParams={Object.fromEntries(searchParams.entries())}
                type="standard"
              />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="off-schedule" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Solicitudes de Proyectos Fuera de POA</CardTitle>
              <CardDescription>
                Filtre y ordene todas las solicitudes para proyectos no incluidos en la programación financiera inicial.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RequestList
                requests={filteredRequests}
                currentUser={currentUser}
                areas={initialAreas}
                searchParams={Object.fromEntries(searchParams.entries())}
                type="off-schedule"
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Distribución de Presupuesto por Estado</CardTitle>
            <CardDescription>
              Comparación de los montos totales por estado de solicitud.
            </CardDescription>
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
