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
import { areas } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

interface RequestListProps {
  requests: BudgetRequest[];
}

export function RequestList({ requests }: RequestListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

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
    router.push(`${pathname}${query}`);
  };

  const filteredRequests = requests.filter(request => {
    const statusMatch = statusFilter === 'all' || request.status === statusFilter;
    const areaMatch = areaFilter === 'all' || request.area === areaFilter;
    return statusMatch && areaMatch;
  });

  const getStatusVariant = (status: BudgetRequest['status']) => {
    switch (status) {
      case 'Approved':
        return 'success';
      case 'Rejected':
        return 'destructive';
      case 'Pending':
      default:
        return 'secondary';
    }
  };

  const translateStatus = (status: BudgetRequest['status']) => {
    switch (status) {
      case 'Approved': return 'Aprobado';
      case 'Rejected': return 'Rechazado';
      case 'Pending': return 'Pendiente';
      default: return status;
    }
  }

  const statuses: (BudgetRequest['status'] | 'all')[] = ['all', 'Pending', 'Approved', 'Rejected'];

  const groupedRequests = filteredRequests.reduce((acc, request) => {
    (acc[request.area] = acc[request.area] || []).push(request);
    return acc;
  }, {} as Record<Area, BudgetRequest[]>);

  const sortedAreas = Object.keys(groupedRequests).sort((a,b) => areas.indexOf(a as Area) - areas.indexOf(b as Area)) as Area[];


  return (
    <div>
      <div className="mb-4 flex items-center gap-4">
        <Select value={statusFilter} onValueChange={(value) => handleFilterChange('status', value)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filtrar por estado" />
          </SelectTrigger>
          <SelectContent>
            {statuses.map(s => <SelectItem key={s} value={s}>{s === 'all' ? 'Todos los Estados' : translateStatus(s as BudgetRequest['status'])}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={areaFilter} onValueChange={(value) => handleFilterChange('area', value)}>
          <SelectTrigger className="w-full sm:w-[220px]">
            <SelectValue placeholder="Filtrar por área" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las Áreas</SelectItem>
            {areas.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

        {sortedAreas.length > 0 ? (
            <div className="space-y-6">
                {sortedAreas.map(area => (
                    <Card key={area}>
                        <CardHeader>
                            <CardTitle>{area}</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <div className="rounded-lg border">
                                <Table>
                                <TableHeader>
                                    <TableRow>
                                    <TableHead>ID de Solicitud</TableHead>
                                    <TableHead className="hidden md:table-cell">Solicitante</TableHead>
                                    <TableHead className="text-right">Monto Solicitado</TableHead>
                                    <TableHead className="text-right">Monto Asignado</TableHead>
                                    <TableHead className="hidden lg:table-cell">Fecha</TableHead>
                                    <TableHead>Estado</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {groupedRequests[area].map(request => (
                                    <TableRow key={request.id} className="cursor-pointer" onClick={() => router.push(`/requests/${request.id}`)}>
                                        <TableCell className="font-medium">{request.id}</TableCell>
                                        <TableCell className="hidden md:table-cell">{request.requester.name}</TableCell>
                                        <TableCell className="text-right">
                                        {new Intl.NumberFormat('es-DO', {
                                            style: 'currency',
                                            currency: request.currency,
                                        }).format(request.amount)}
                                        </TableCell>
                                        <TableCell className="text-right">
                                        {request.assignedAmount != null ? new Intl.NumberFormat('es-DO', {
                                            style: 'currency',
                                            currency: request.currency,
                                        }).format(request.assignedAmount) : '-'}
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell">
                                        {new Date(request.createdAt).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell>
                                        <Badge variant={getStatusVariant(request.status)}>{translateStatus(request.status)}</Badge>
                                        </TableCell>
                                    </TableRow>
                                    ))}
                                </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        ) : (
             <div className="rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID de Solicitud</TableHead>
                            <TableHead className="hidden sm:table-cell">Área</TableHead>
                            <TableHead className="hidden md:table-cell">Solicitante</TableHead>
                            <TableHead className="text-right">Monto Solicitado</TableHead>
                            <TableHead className="text-right">Monto Asignado</TableHead>
                            <TableHead className="hidden lg:table-cell">Fecha</TableHead>
                            <TableHead>Estado</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <TableRow>
                            <TableCell colSpan={7} className="text-center h-24">
                            No se encontraron solicitudes.
                            </TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </div>
        )}
    </div>
  );
}
