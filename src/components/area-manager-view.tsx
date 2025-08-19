
'use client';

import React, { useEffect, useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from './ui/button';
import { Building, Users } from 'lucide-react';
import { getAreas } from '@/lib/data';
import { users as allUsersData } from '@/scripts/seed-firestore';
import type { AreaDetails, User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useRouter } from 'next/navigation';
import { Skeleton } from './ui/skeleton';
import Link from 'next/link';

interface AreaWithManager extends AreaDetails {
  manager: User | null;
}

export function AreaManagerView() {
  const [areasWithManagers, setAreasWithManagers] = useState<AreaWithManager[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      const areas = await getAreas();

      const areasData = areas.map(area => {
        const manager = allUsersData.find(u => u.email === area.managerEmail) || null;
        return { ...area, manager };
      });

      setAreasWithManagers(areasData);
      setIsLoading(false);
    }
    loadData();
  }, []);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Users />
          <span className="sr-only">Vistas de Gestor</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end">
        <DropdownMenuLabel>Vistas de Gestor por Área</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isLoading ? (
            <div className="p-2 space-y-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
            </div>
        ) : (
        <DropdownMenuGroup>
           <DropdownMenuItem asChild>
              <Link href="/requests">
                <Building className="mr-2 h-4 w-4" />
                <span>Dashboard Principal (Admin)</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          {areasWithManagers.map(area => (
            <DropdownMenuItem key={area.name} asChild>
              <Link href={`/dashboard/${encodeURIComponent(area.name)}`}>
                  {area.manager && (
                    <Avatar className="h-6 w-6 mr-2">
                      <AvatarImage src={area.manager.avatarUrl} alt={area.manager.name} />
                      <AvatarFallback>{area.manager.name.slice(0, 1)}</AvatarFallback>
                    </Avatar>
                  )}
                  <div className="flex flex-col">
                    <span className="font-medium">{area.name}</span>
                    <span className="text-xs text-muted-foreground">{area.manager?.name || 'Sin gestor'}</span>
                  </div>
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
