
'use client';

import { usePathname, useSearchParams, useRouter } from 'next/navigation';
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
  LogOut,
} from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { useEffect, useState } from 'react';
import type { User, AreaDetails } from '@/lib/types';
import { getCurrentUser, getAreas } from '@/lib/data';
import { users as allUsersData } from '@/scripts/seed-firestore';
import { AreaManagerView } from './area-manager-view';
import { Skeleton } from './ui/skeleton';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [viewingManager, setViewingManager] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const areaQuery = searchParams.get('area');

  useEffect(() => {
    async function fetchUserAndContext() {
      setIsLoading(true);
      const user = await getCurrentUser();
      setCurrentUser(user);

      if (areaQuery) {
        const areas = await getAreas();
        const selectedArea = areas.find(a => a.name === areaQuery);
        if (selectedArea) {
          const manager = allUsersData.find(u => u.email === selectedArea.managerEmail);
          setViewingManager(manager || null);
        } else {
          setViewingManager(null);
        }
      } else {
        setViewingManager(null);
      }
      setIsLoading(false);
    }
    fetchUserAndContext();
  }, [areaQuery]);

  const getInitials = (name: string) => {
    if (!name) return '';
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return names[0].substring(0, 2);
  }

  const isDashboardActive = (pathname === '/requests' || (pathname.startsWith('/requests/') && !pathname.startsWith('/requests/new') && !pathname.startsWith('/requests/edit') && !pathname.startsWith('/requests/trash')));
  const isNewRequestActive = pathname === '/requests/new';
  const isNewOffScheduleActive = pathname === '/requests/new-off-schedule';
  const isTrashActive = pathname === '/requests/trash';
  
  const displayUser = viewingManager || currentUser;
  const inManagerView = !!viewingManager;
  
  const handleReturnToOwnView = () => {
    router.push('/requests');
  };

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" defaultOpen={false}>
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
            <div className="flex items-center gap-2">
                {inManagerView && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                         <Button variant="outline" size="sm" onClick={handleReturnToOwnView}>
                          <LogOut className="h-4 w-4 mr-2"/>
                          Volver a mi vista
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Está viendo como {viewingManager.name}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
                <AreaManagerView />
                <ThemeToggle />
                {isLoading ? (
                    <Skeleton className="h-8 w-8 rounded-full" />
                ) : (
                    displayUser && (
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger>
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={displayUser.avatarUrl} alt={displayUser.name} />
                                        <AvatarFallback>{getInitials(displayUser.name)}</AvatarFallback>
                                    </Avatar>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p className="font-semibold">{displayUser.name}</p>
                                    <p className="text-muted-foreground">{displayUser.email}</p>
                                     {inManagerView && <p className="text-xs text-center mt-1 text-primary font-bold">(Vista de Gestor)</p>}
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
