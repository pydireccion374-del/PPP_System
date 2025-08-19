
'use client';

import { usePathname, useRouter } from 'next/navigation';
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
import { ThemeToggle } from './theme-toggle';
import type { User } from '@/lib/types';
import { Skeleton } from './ui/skeleton';
import React, { useEffect } from 'react';
import { auth } from '@/lib/firebase';

export function AppLayout({ children, currentUser }: { children: React.ReactNode, currentUser: User | null }) {
  const pathname = usePathname();
  const router = useRouter();

  const isDashboardActive = (pathname === '/requests' || (pathname.startsWith('/requests/') && !pathname.startsWith('/requests/new') && !pathname.startsWith('/requests/edit') && !pathname.startsWith('/requests/trash')));
  const isNewRequestActive = pathname === '/requests/new';
  const isNewOffScheduleActive = pathname === '/requests/new-off-schedule';
  const isTrashActive = pathname === '/requests/trash';
  
  useEffect(() => {
    // Redirect if user is logged in and tries to access /login
    if (currentUser && pathname.startsWith('/login')) {
      router.push('/requests');
    }
    // Redirect if user is not logged in and tries to access a protected route
    if (!currentUser && !pathname.startsWith('/login')) {
      router.push('/login');
    }
  }, [currentUser, pathname, router]);


  const UserMenuSkeleton = () => (
    <div className="flex items-center gap-2">
      <Skeleton className="h-10 w-10 rounded-full" />
    </div>
  );

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/login');
  };

  const UserMenu = () => {
      if (!currentUser) return <UserMenuSkeleton />;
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
            <DropdownMenuItem onClick={handleLogout}>
                Cerrar Sesión
            </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      )
  }
  
  // If we are on the login page, just render the children without the main layout
  if (pathname.startsWith('/login')) {
    return <>{children}</>;
  }
  
  // While redirecting or if user status is not determined for protected routes, show a loader
  if (!currentUser && !pathname.startsWith('/login')) {
    return <div className="flex h-screen w-screen items-center justify-center"><p>Cargando...</p></div>;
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
            <UserMenu />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
