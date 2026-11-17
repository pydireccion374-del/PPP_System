'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarInset,
  SidebarTrigger,
  SidebarRail,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Home,
  LayoutDashboard,
  PlusCircle,
  Trash2,
  CalendarOff,
  Briefcase,
  Calendar,
  Layers,
  Building2,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { ThemeToggle } from './theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { useEffect, useState } from 'react';
import type { User, AreaDetails, Project, BudgetRequest } from '@/lib/types';
import { getCurrentUser, getAreas, getProjects, getRequests } from '@/lib/data';
import { Skeleton } from './ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { isMissionArea } from '@/lib/poa-calculations';
import { GlobalCommandPalette } from './global-command-palette';
import { PendingInboxPopover } from './pending-inbox-popover';

interface AppLayoutProps {
  children: React.ReactNode;
  initialUser?: User | null;
  initialAreas?: AreaDetails[];
  initialProjectYears?: number[];
  initialProjects?: Project[];
  initialRequests?: BudgetRequest[];
}

export function AppLayout({
  children,
  initialUser,
  initialAreas,
  initialProjectYears,
  initialProjects,
  initialRequests,
}: AppLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [currentUser, setCurrentUser] = useState<User | null>(initialUser ?? null);
  const [areas, setAreas] = useState<AreaDetails[]>(initialAreas ?? []);
  const [projectYears, setProjectYears] = useState<number[]>(initialProjectYears ?? []);
  const [projects, setProjects] = useState<Project[]>(initialProjects ?? []);
  const [requests, setRequests] = useState<BudgetRequest[]>(initialRequests ?? []);
  const [isLoading, setIsLoading] = useState(!initialUser && !initialAreas);
  const [isAreasOpen, setIsAreasOpen] = useState(pathname.startsWith('/dashboard/'));

  const currentYear = new Date().getFullYear().toString();
  const yearParam = searchParams.get('year');
  const yearFilter = yearParam || currentYear;

  useEffect(() => {
    if (initialProjects) setProjects(initialProjects);
  }, [initialProjects]);

  useEffect(() => {
    if (initialRequests) setRequests(initialRequests);
  }, [initialRequests]);

  useEffect(() => {
    if (initialUser && initialAreas && initialProjectYears && initialProjects && initialRequests) {
      return;
    }
    async function fetchUserAndContext() {
      setIsLoading(true);
      const [user, areaList, fetchedProjects, fetchedRequests] = await Promise.all([
        getCurrentUser(),
        getAreas(),
        getProjects(),
        getRequests(),
      ]);
      setCurrentUser(user);
      setAreas([...areaList].sort((a, b) => a.name.localeCompare(b.name)));
      setProjects(fetchedProjects);
      setRequests(fetchedRequests);

      const years = Array.from(
        new Set(fetchedProjects.map((p) => p.year).filter((y): y is number => y != null))
      ).sort((a, b) => b - a);
      setProjectYears(years);

      setIsLoading(false);
    }
    fetchUserAndContext();
  }, [initialUser, initialAreas, initialProjectYears, initialProjects, initialRequests]);

  const handleYearChange = (year: string) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    if (year === 'all') {
      current.set('year', 'all');
    } else {
      current.set('year', year);
    }
    const search = current.toString();
    const query = search ? `?${search}` : '';
    router.push(`${pathname}${query}`);
  };

  const withYearParam = (href: string) => {
    if (!yearParam) return href;
    return `${href}?year=${encodeURIComponent(yearParam)}`;
  };

  const getInitials = (name: string) => {
    if (!name) return '';
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return names[0].substring(0, 2);
  };

  // Print routes get a clean canvas (no sidebar, no header)
  const isPrintRoute = pathname.includes('/print');
  if (isPrintRoute) {
    return <>{children}</>;
  }

  const isDashboardActive = pathname === '/requests';
  const isProjectsActive = pathname === '/projects';
  const isExercisesActive = pathname === '/exercises';
  const isPoaMonitoringActive = pathname === '/' || pathname.startsWith('/poa-monitoring');
  const isAreasActive = pathname.startsWith('/dashboard/');
  const isNewRequestActive = pathname === '/requests/new';
  const isNewOffScheduleActive = pathname === '/requests/new-off-schedule';
  const isTrashActive = pathname === '/requests/trash';

  const missionAreas = areas.filter((a) => isMissionArea(a.name));
  const transversalAreas = areas.filter((a) => !isMissionArea(a.name));

  const getHeaderBreadcrumb = () => {
    if (pathname.startsWith('/poa-monitoring/report-2026')) return 'Informe POA 2026';
    if (pathname.startsWith('/poa-monitoring/report')) return 'Informe de Monitoreo POA';
    if (pathname === '/' || pathname.startsWith('/poa-monitoring')) return 'Monitoreo de POA';
    if (pathname === '/requests') return 'Dashboard Principal';
    if (pathname === '/projects') return 'Catálogo de Proyectos';
    if (pathname === '/exercises') return 'Ejercicios Presupuestarios';
    if (pathname.startsWith('/dashboard/')) {
      const areaSlug = pathname.replace('/dashboard/', '');
      return `Área · ${decodeURIComponent(areaSlug)}`;
    }
    if (pathname === '/requests/new') return 'Nueva Solicitud POA';
    if (pathname === '/requests/new-off-schedule') return 'Proyecto Fuera de POA';
    if (pathname.startsWith('/requests/edit-off-schedule/')) return 'Editar Fuera de POA';
    if (pathname.startsWith('/requests/edit/')) return 'Editar Solicitud';
    if (pathname === '/requests/trash') return 'Papelera de Solicitudes';
    if (pathname.startsWith('/requests/')) {
      return `Solicitud ${pathname.replace('/requests/', '')}`;
    }
    return 'SistemPre';
  };

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" defaultOpen={true}>
        <SidebarHeader className="p-0">
          <Link href={withYearParam('/')}>
            <Logo />
          </Link>
          <SidebarSeparator />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem className="mx-2">
              <SidebarMenuButton asChild isActive={isPoaMonitoringActive} tooltip="Inicio · Monitoreo de POA">
                <Link href={withYearParam('/')}>
                  <Home />
                  <span className="whitespace-nowrap">Monitoreo de POA</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem className="mx-2">
              <SidebarMenuButton asChild isActive={isDashboardActive} tooltip="Dashboard Principal">
                <Link href={withYearParam('/requests')}>
                  <LayoutDashboard />
                  <span className="whitespace-nowrap">Dashboard Principal</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem className="mx-2">
              <SidebarMenuButton asChild isActive={isProjectsActive} tooltip="Proyectos">
                <Link href={withYearParam('/projects')}>
                  <Briefcase />
                  <span className="whitespace-nowrap">Proyectos</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem className="mx-2">
              <SidebarMenuButton asChild isActive={isExercisesActive} tooltip="Ejercicios">
                <Link href={withYearParam('/exercises')}>
                  <Layers />
                  <span className="whitespace-nowrap">Ejercicios</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <Collapsible
              open={isAreasOpen}
              onOpenChange={setIsAreasOpen}
              className="group/collapsible"
            >
              <SidebarMenuItem className="mx-2">
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton isActive={isAreasActive} tooltip="Áreas">
                    <Building2 />
                    <span className="whitespace-nowrap">Áreas</span>
                    <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub className="max-h-72 overflow-y-auto pr-1">
                    {missionAreas.length > 0 && (
                      <li className="px-2 pt-1.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">
                        Misionales
                      </li>
                    )}
                    {missionAreas.map((area) => {
                      const areaHref = withYearParam(`/dashboard/${encodeURIComponent(area.name)}`);
                      const isAreaCurrent = decodeURIComponent(pathname) === `/dashboard/${area.name}`;
                      return (
                        <SidebarMenuSubItem key={area.id}>
                          <SidebarMenuSubButton asChild isActive={isAreaCurrent} size="sm">
                            <Link href={areaHref} title={area.name}>
                              <span className="truncate">{area.name}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      );
                    })}
                    {transversalAreas.length > 0 && (
                      <li className="px-2 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">
                        Transversales
                      </li>
                    )}
                    {transversalAreas.map((area) => {
                      const areaHref = withYearParam(`/dashboard/${encodeURIComponent(area.name)}`);
                      const isAreaCurrent = decodeURIComponent(pathname) === `/dashboard/${area.name}`;
                      return (
                        <SidebarMenuSubItem key={area.id}>
                          <SidebarMenuSubButton asChild isActive={isAreaCurrent} size="sm">
                            <Link href={areaHref} title={area.name}>
                              <span className="truncate">{area.name}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      );
                    })}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>

            <SidebarSeparator className="my-2" />

            <SidebarMenuItem className="mx-2">
              <SidebarMenuButton asChild isActive={isNewRequestActive} tooltip="Nueva Solicitud">
                <Link href={withYearParam('/requests/new')}>
                  <PlusCircle />
                  <span className="whitespace-nowrap">Nueva Solicitud</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem className="mx-2">
              <SidebarMenuButton
                asChild
                isActive={isNewOffScheduleActive}
                tooltip="Proyecto Fuera de POA"
              >
                <Link href={withYearParam('/requests/new-off-schedule')}>
                  <CalendarOff />
                  <span className="whitespace-nowrap">Proyecto Fuera de POA</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem className="mx-2">
              <SidebarMenuButton asChild isActive={isTrashActive} tooltip="Papelera">
                <Link href={withYearParam('/requests/trash')}>
                  <Trash2 />
                  <span className="whitespace-nowrap">Papelera</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b bg-card/90 px-4 backdrop-blur-sm sm:h-16 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <SidebarTrigger />
            <div className="hidden sm:flex items-center gap-2 text-sm min-w-0">
              <span className="text-muted-foreground/60">/</span>
              <span className="font-medium text-foreground truncate">{getHeaderBreadcrumb()}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <GlobalCommandPalette areas={areas} projects={projects} requests={requests} />
            <PendingInboxPopover requests={requests} yearFilter={yearFilter} />
            <Select value={yearFilter} onValueChange={handleYearChange}>
              <SelectTrigger className="w-[150px] sm:w-[180px] h-9">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <SelectValue placeholder="Seleccionar año" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los Años</SelectItem>
                {projectYears.map((year) => (
                  <SelectItem key={year} value={String(year)}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ThemeToggle />
            {isLoading ? (
              <Skeleton className="h-8 w-8 rounded-full" />
            ) : (
              currentUser && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />
                        <AvatarFallback>{getInitials(currentUser.name)}</AvatarFallback>
                      </Avatar>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-semibold">{currentUser.name}</p>
                      <p className="text-muted-foreground">{currentUser.email}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )
            )}
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
