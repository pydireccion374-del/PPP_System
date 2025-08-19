
'use client';

import { usePathname } from 'next/navigation';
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
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from '@/components/ui/sidebar';
import {
  Home,
  PlusCircle,
  Trash2,
  CalendarOff,
  LayoutDashboard,
} from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { ThemeToggle } from './theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { useEffect, useState } from 'react';
import type { User, AreaDetails } from '@/lib/types';
import { getCurrentUser, getAreas } from '@/lib/data';
import { Skeleton } from './ui/skeleton';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { slugify } from '@/scripts/seed-firestore';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [areas, setAreas] = useState<AreaDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    async function fetchUserAndContext() {
      setIsLoading(true);
      const [user, areaList] = await Promise.all([
          getCurrentUser(),
          getAreas(),
      ]);
      setCurrentUser(user);
      setAreas(areaList.sort((a, b) => a.name.localeCompare(b.name)));
      setIsLoading(false);
    }
    fetchUserAndContext();
  }, []);

  const getInitials = (name: string) => {
    if (!name) return '';
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return names[0].substring(0, 2);
  }

  const isDashboardActive = pathname === '/requests';
  const isNewRequestActive = pathname === '/requests/new';
  const isNewOffScheduleActive = pathname === '/requests/new-off-schedule';
  const isTrashActive = pathname === '/requests/trash';
  const isAreaDashboardActive = pathname.startsWith('/dashboard');

  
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
                <Collapsible>
                    <CollapsibleTrigger asChild>
                         <SidebarMenuButton
                            isActive={isAreaDashboardActive}
                            tooltip="Dashboards por Área"
                            className="w-full justify-between"
                        >
                            <div className='flex items-center gap-2'>
                                <LayoutDashboard />
                                <span>Dashboards por Área</span>
                            </div>
                        </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <SidebarMenuSub>
                           {areas.map((area) => (
                               <SidebarMenuSubItem key={area.id}>
                                   <SidebarMenuSubButton asChild isActive={pathname.includes(encodeURIComponent(area.name))}>
                                        <Link href={`/dashboard/${encodeURIComponent(area.name)}`}>
                                            <span>{area.name}</span>
                                        </Link>
                                   </SidebarMenuSubButton>
                               </SidebarMenuSubItem>
                           ))}
                        </SidebarMenuSub>
                    </CollapsibleContent>
                </Collapsible>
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
            <div className="flex items-center gap-2">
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
