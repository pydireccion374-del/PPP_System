
'use client';

import React, { useEffect, useMemo, useState } from 'react';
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
import { useRouter, useSearchParams } from 'next/navigation';
import { Skeleton } from './ui/skeleton';

interface AreaWithManager extends AreaDetails {
  manager: User | null;
}

export function AreaManagerView() {
  const [areasWithManagers, setAreasWithManagers] = useState<AreaWithManager[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentAreaFilter = searchParams.get('area');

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
  
  const handleSelectArea = (areaName: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('area', areaName);
    router.push(`/requests?${params.toString()}`);
  };
  
  const handleShowAll = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('area');
    router.push(`/requests?${params.toString()}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Users />
          <span className="sr-only">Gestión por Área</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end">
        <DropdownMenuLabel>Filtrar por Área de Gestor</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isLoading ? (
            <div className="p-2 space-y-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
            </div>
        ) : (
        <DropdownMenuGroup>
            <DropdownMenuItem onSelect={handleShowAll} disabled={!currentAreaFilter}>
              <Building className="mr-2 h-4 w-4" />
              <span>Mostrar Todas las Áreas</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          {areasWithManagers.map(area => (
            <DropdownMenuItem key={area.name} onSelect={() => handleSelectArea(area.name)}>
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
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
