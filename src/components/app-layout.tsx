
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
  SidebarInset,
  SidebarTrigger,
  SidebarRail,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import {
  Home,
  PlusCircle,
  Trash2,
  CalendarOff,
  Briefcase,
  BarChart,
  Calendar,
} from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { ThemeToggle } from './theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { useEffect, useState } from 'react';
import type { User, AreaDetails, Project } from '@/lib/types';
import { getCurrentUser, getAreas, getProjects } from '@/lib/data';
import { Skeleton } from './ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [areas, setAreas] = useState<AreaDetails[]>([]);
  const [projectYears, setProjectYears] = useState<(number | undefined)[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const currentYear = new Date().getFullYear().toString();
  const yearFilter = searchParams.get('year') || currentYear;

  useEffect(() => {
    async function fetchUserAndContext() {
      setIsLoading(true);
      const [user, areaList, fetchedProjects] = await Promise.all([
          getCurrentUser(),
          getAreas(),
          getProjects(),
      ]);
      setCurrentUser(user);
      setAreas(areaList.sort((a, b) => a.name.localeCompare(b.name)));
      
      const years = Array.from(new Set(fetchedProjects.map(p => p.year).filter(y => y != null))).sort((a, b) => b! - a!);
      setProjectYears(years);

      setIsLoading(false);
    }
    fetchUserAndContext();
  }, []);
  
  const handleYearChange = (year: string) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    if (year === 'all') {
      current.delete('year');
    } else {
      current.set('year', year);
    }
    const search = current.toString();
    const query = search ? `?${search}` : '';
    router.push(`${pathname}${query}`);
  };

  const getInitials = (name: string) => {
    if (!name) return '';
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return names[0].substring(0, 2);
  }

  // ── Print routes get a clean canvas (no sidebar, no header) ──
  const isPrintRoute = pathname.includes('/print');
  if (isPrintRoute) {
    return <>{children}</>;
  }

  const isDashboardActive = pathname === '/requests';
  const isProjectsActive = pathname === '/projects';
  const isPoaMonitoringActive = pathname === '/poa-monitoring';
  const isNewRequestActive = pathname === '/requests/new';
  const isNewOffScheduleActive = pathname === '/requests/new-off-schedule';
  const isTrashActive = pathname === '/requests/trash';
  
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" defaultOpen={true}>
        <SidebarHeader className="p-0">
          <Link href="/requests">
            <Logo />
          </Link>
           <SidebarSeparator />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem className="mx-2">
              <SidebarMenuButton
                asChild
                isActive={isDashboardActive}
                tooltip="Inicio"
              >
                <Link href="/requests">
                  <Home />
                  <span>Inicio</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem className="mx-2">
              <SidebarMenuButton
                asChild
                isActive={isProjectsActive}
                tooltip="Proyectos"
              >
                <Link href="/projects">
                  <Briefcase />
                  <span>Proyectos</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem className="mx-2">
              <SidebarMenuButton
                asChild
                isActive={isPoaMonitoringActive}
                tooltip="Monitoreo de POA"
              >
                <Link href="/poa-monitoring">
                  <BarChart />
                  <span>Monitoreo de POA</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            
            <SidebarSeparator className="my-2" />

            <SidebarMenuItem className="mx-2">
              <SidebarMenuButton
                asChild
                isActive={isNewRequestActive}
                tooltip="Nueva Solicitud"
              >
                <Link href="/requests/new">
                  <PlusCircle />
                  <span>Nueva Solicitud</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem className="mx-2">
              <SidebarMenuButton
                asChild
                isActive={isNewOffScheduleActive}
                tooltip="Proyecto Fuera de POA"
              >
                <Link href="/requests/new-off-schedule">
                  <CalendarOff />
                  <span>Proyecto Fuera de POA</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem className="mx-2">
              <SidebarMenuButton
                asChild
                isActive={isTrashActive}
                tooltip="Papelera"
              >
                <Link href="/requests/trash">
                  <Trash2 />
                  <span>Papelera</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b bg-background/95 px-4 backdrop-blur-sm sm:h-16 sm:px-6">
            <SidebarTrigger />
            <div className="flex items-center gap-4">
                <Select value={yearFilter} onValueChange={handleYearChange}>
                    <SelectTrigger className="w-[180px] h-9">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <SelectValue placeholder="Seleccionar año" />
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos los Años</SelectItem>
                        {projectYears.map(year => year && <SelectItem key={year} value={String(year)}>{year}</SelectItem>)}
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
