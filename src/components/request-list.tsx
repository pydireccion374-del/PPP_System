
'use client';

import * as React from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { BudgetRequest, Area } from '@/lib/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { areas, getCurrentUser } from '@/lib/data';
import { Button } from './ui/button';
import { Eye, Edit } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Label } from './ui/label';

interface RequestListProps {
  requests: BudgetRequest[];
  disableStatusFilter?: boolean;
}

export function RequestList({ requests, disableStatusFilter = false }: RequestListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentUser = getCurrentUser();

  const statusFilter = searchParams.get('status') || 'all';
  const areaFilter = searchParams.get('area') || 'all';

  const handleFilterChange = (type: 'status' | 'area', value: string) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    if (value === 'all') {
      current.delete(type);
    } else {
      current.set(type, value);
    }
    const search = current.toString();
    const query = search ? `?${search}` : '';
    router.push(`${pathname}${query}`, { scroll: false });
  };

  const filteredRequests = requests.filter(request => {
    const statusMatch = disableStatusFilter || statusFilter === 'all' || request.status === statusFilter;
    const areaMatch = areaFilter === 'all' || request.area === areaFilter;
    return statusMatch && areaMatch;
  });

  const getStatusVariant = (status: BudgetRequest['status']): "success" | "destructive" | "warning" | "pending" | "in-review" | "archived" => {
    switch (status) {
      case 'Approved':
        return 'success';
      case 'Rejected':
        return 'destructive';
      case 'En revisión':
        return 'in-review';
      case 'Pending':
        return 'pending';
      case 'Requiere Modificación':
        return 'warning';
      case 'Archived':
        return 'archived';
      default:
        return 'pending';
    }
  };

  const translateStatus = (status: BudgetRequest['status']) => {
    switch (status) {
      case 'Approved': return 'Aprobado';
      case 'Rejected': return 'Rechazado';
      case 'Pending': return 'Pendiente';
      case 'En revisión': return 'En revisión';
      case 'Requiere Modificación': return 'Requiere Modificación';
      case 'Archived': return 'Archivado';
      default: return status;
    }
  }

  const statuses: (BudgetRequest['status'] | 'all')[] = ['all', 'En revisión', 'Pending', 'Approved', 'Rejected', 'Requiere Modificación', 'Archived'];

  const getStatusFilterClass = (status: BudgetRequest['status'] | 'all') => {
    if (statusFilter !== status) return 'bg-transparent';
    if (status === 'all' && statusFilter === 'all') return 'bg-primary text-primary-foreground hover:bg-primary/90';
    
    switch (status) {
      case 'Approved':
        return 'bg-green-600 hover:bg-green-700 text-white';
      case 'Rejected':
        return 'bg-red-600 hover:bg-red-700 text-white';
      case 'En revisión':
        return 'bg-yellow-500 hover:bg-yellow-600 text-white';
      case 'Pending':
        return 'bg-gray-500 hover:bg-gray-600 text-white';
      case 'Requiere Modificación':
        return 'bg-orange-500 hover:bg-orange-600 text-white';
       case 'Archived':
        return 'bg-purple-500 hover:bg-purple-600 text-white';
      default:
        return '';
    }
  };


  return (
    <div>
       <div className="mb-4 flex flex-col gap-4">
         <div className="grid sm:grid-cols-4 gap-2 w-full">
            <div className="sm:col-span-1">
                <Label htmlFor='area-filter' className="text-sm font-medium text-muted-foreground">Área:</Label>
                <Select value={areaFilter} onValueChange={(value) => handleFilterChange('area', value)}>
                    <SelectTrigger id='area-filter' className="w-full h-9">
                        <SelectValue placeholder="Filtrar por área" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todas las Áreas</SelectItem>
                        {areas.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
         </div>
         {!disableStatusFilter && (
            <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-muted-foreground">Estado:</span>
                {statuses.map(s => (
                    <Button
                    key={s}
                    variant={'outline'}
                    size="sm"
                    onClick={() => handleFilterChange('status', s)}
                    className={cn('capitalize h-8 px-3', getStatusFilterClass(s))}
                    >
                    {s === 'all' ? 'Todos' : translateStatus(s as BudgetRequest['status'])}
                    </Button>
                ))}
            </div>
         )}
      </div>

       <div className="rounded-lg border">
          <Table>
          <TableHeader>
              <TableRow>
                  <TableHead>ID de Solicitud</TableHead>
                  <TableHead className="hidden md:table-cell">Proyecto</TableHead>
                  <TableHead className="hidden lg:table-cell">Area</TableHead>
                  <TableHead className="hidden md:table-cell">Solicitante</TableHead>
                  <TableHead className="hidden lg:table-cell">Fecha</TableHead>
                  <TableHead className="text-right">Monto</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Acciones</TableHead>
              </TableRow>
          </TableHeader>
          <TableBody>
              {filteredRequests.length > 0 ? (
                  filteredRequests.map(request => {
                    const canEdit = (request.status === 'Requiere Modificación' && request.requester.email === currentUser.email) || currentUser.role === 'admin';
                    
                    return (
                        <TableRow key={request.id}>
                            <TableCell className="font-medium">{request.id}</TableCell>
                            <TableCell className="hidden md:table-cell">{request.proyecto || '-'}</TableCell>
                            <TableCell className="hidden lg:table-cell">{request.area}</TableCell>
                            <TableCell className="hidden md:table-cell">{request.requester.name}</TableCell>
                            <TableCell className="hidden lg:table-cell">
                            {new Date(request.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-right">
                            {new Intl.NumberFormat('es-DO', {
                                style: 'currency',
                                currency: request.currency,
                            }).format(request.amount)}
                            </TableCell>
                            <TableCell>
                            <Badge variant={getStatusVariant(request.status)}>{translateStatus(request.status)}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Button variant="ghost" size="icon" onClick={() => router.push(`/requests/${request.id}`)}>
                                  <Eye className="h-4 w-4" />
                                  <span className="sr-only">Ver Solicitud</span>
                                </Button>
                                {canEdit && (
                                <Button variant="ghost" size="icon" onClick={() => router.push(`/requests/edit/${request.id}`)}>
                                    <Edit className="h-4 w-4" />
                                    <span className="sr-only">Modificar Solicitud</span>
                                </Button>
                                )}
                              </div>
                            </TableCell>
                        </TableRow>
                    )
                  })
              ) : (
                  <TableRow>
                      <TableCell colSpan={8} className="text-center h-24">
                      No se encontraron solicitudes.
                      </TableCell>
                  </TableRow>
              )}
          </TableBody>
          </Table>
      </div>
    </div>
  );
}
