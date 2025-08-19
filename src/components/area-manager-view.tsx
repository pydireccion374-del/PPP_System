
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { PlusCircle, Users } from 'lucide-react';
import { getAreas, getRequests } from '@/lib/data';
import { users as allUsersData } from '@/scripts/seed-firestore';
import type { AreaDetails, BudgetRequest, User } from '@/lib/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { RequestList } from './request-list';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Skeleton } from './ui/skeleton';
import { useRouter } from 'next/navigation';

interface AreaWithManager extends AreaDetails {
  manager: User | null;
}

export function AreaManagerView() {
  const [isOpen, setIsOpen] = useState(false);
  const [areasWithManagers, setAreasWithManagers] = useState<AreaWithManager[]>([]);
  const [allRequests, setAllRequests] = useState<BudgetRequest[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      async function loadData() {
        setIsLoading(true);
        const [areas, requests, user] = await Promise.all([
          getAreas(),
          getRequests(),
          Promise.resolve(allUsersData.find(u => u.role === 'admin')), // Simplified currentUser logic
        ]);

        const areasData = areas.map(area => {
          const manager = allUsersData.find(u => u.email === area.managerEmail) || null;
          return { ...area, manager };
        });

        setAreasWithManagers(areasData);
        setAllRequests(requests);
        setCurrentUser(user || null);
        setIsLoading(false);
      }
      loadData();
    }
  }, [isOpen]);

  const requestsByArea = useMemo(() => {
    return allRequests.reduce((acc, request) => {
      (acc[request.area] = acc[request.area] || []).push(request);
      return acc;
    }, {} as Record<string, BudgetRequest[]>);
  }, [allRequests]);
  
  const handleNewRequest = (areaName: string) => {
    setIsOpen(false);
    router.push(`/requests/new?area=${encodeURIComponent(areaName)}`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Users />
          <span className="sr-only">Gestión por Área</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-6xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Gestión por Área</DialogTitle>
          <DialogDescription>
            Vea las solicitudes por área y cree nuevas solicitudes para un área específica.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-grow overflow-auto pr-4">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="border rounded-md p-4">
                  <Skeleton className="h-6 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {areasWithManagers.map(area => (
                <AccordionItem key={area.name} value={area.name}>
                  <AccordionTrigger>
                    <div className="flex items-center gap-3">
                      {area.manager && (
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={area.manager.avatarUrl} alt={area.manager.name} />
                          <AvatarFallback>{area.manager.name.slice(0, 2)}</AvatarFallback>
                        </Avatar>
                      )}
                      <div>
                        <p className="font-semibold text-left">{area.name}</p>
                        <p className="text-sm text-muted-foreground text-left">{area.manager?.name || 'Sin gestor asignado'}</p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <div className="flex justify-end mb-4">
                         <Button size="sm" onClick={() => handleNewRequest(area.name)}>
                           <PlusCircle className="mr-2 h-4 w-4" />
                           Nueva Solicitud para esta Área
                         </Button>
                      </div>
                      <RequestList
                        requests={requestsByArea[area.name] || []}
                        currentUser={currentUser}
                      />
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
