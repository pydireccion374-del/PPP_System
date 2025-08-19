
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
} from '@/components/ui/sidebar';
import {
  Home,
  PlusCircle,
  Trash2,
  CalendarOff,
} from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/data';
import { ThemeToggle } from './theme-toggle';
import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';
import { Skeleton } from './ui/skeleton';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      setIsLoading(true);
      const user = await getCurrentUser();
      setCurrentUser(user);
      setIsLoading(false);
    };
    fetchUser();
  }, []);

  const isDashboardActive = (pathname === '/requests' || (pathname.startsWith('/requests/') && !pathname.startsWith('/requests/new') && !pathname.startsWith('/requests/edit') && !pathname.startsWith('/requests/trash')));
  const isNewRequestActive = pathname === '/requests/new';
  const isNewOffScheduleActive = pathname === '/requests/new-off-schedule';
  const isTrashActive = pathname === '/requests/trash';
  
  const UserMenuSkeleton = () => (
    <div className="flex items-center gap-2">
      <Skeleton className="h-10 w-10 rounded-full" />
    </div>
  );

  const UserMenu = () => {
      if (!currentUser) return null;
      return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar>
                <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} data-ai-hint="person" />
                <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="sr-only">Menú de usuario</span>
            </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
            <DropdownMenuLabel>{currentUser.name}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Configuración</DropdownMenuItem>
            <DropdownMenuItem>Soporte</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
                <Link href="/login">Cerrar Sesión</Link>
            </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      )
  }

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
            <ThemeToggle />
            {isLoading ? <UserMenuSkeleton /> : <UserMenu />}
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
