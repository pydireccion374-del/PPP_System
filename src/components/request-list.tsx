
'use client';

import * as React from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { BudgetRequest, Area, AreaDetails, User } from '@/lib/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getAreas, getCurrentUser } from '@/lib/data';
import { Button } from './ui/button';
import { Edit, ArrowUpDown, ChevronLeft, ChevronRight, Search, Printer } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Label } from './ui/label';
import { format } from 'date-fns';
import { Input } from './ui/input';
import { PrintRequestButton } from './print-request-button';
import { Skeleton } from './ui/skeleton';

interface RequestListProps {
  requests: BudgetRequest[];
  disableStatusFilter?: boolean;
}

const ITEMS_PER_PAGE = 7;

export function RequestList({ requests, disableStatusFilter = false }: RequestListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [currentUser, setCurrentUser] = React.useState<User | null>(null);
  const [areas, setAreas] = React.useState<AreaDetails[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      // Fetch data that is relevant for the entire list, like areas for filtering
      const [user, areaList] = await Promise.all([
          getCurrentUser(), // Still needed for role-based logic (canEdit)
          getAreas()
      ]);
      setCurrentUser(user);
      setAreas(areaList);
      setIsLoading(false);
    }
    loadData();
  }, []);

  const statusFilter = searchParams.get('status') || 'all';
  const areaFilter = searchParams.get('area') || 'all';
  const searchQuery = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'createdAt';
  const order = searchParams.get('order') || 'desc';
  const currentPage = Number(searchParams.get('page')) || 1;

  const handleFilterChange = (type: 'status' | 'area', value: string) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    if (value === 'all') {
      current.delete(type);
    } else {
      current.set(type, value);
    }
    current.set('page', '1'); // Reset to first page on filter change
    const search = current.toString();
    const query = search ? `?${search}` : '';
    router.push(`${pathname}${query}`, { scroll: false });
  };
  
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    const value = event.target.value;
    if (value) {
        current.set('q', value);
    } else {
        current.delete('q');
    }
    current.set('page', '1');
    const search = current.toString();
    const query = search ? `?${search}` : '';
    router.push(`${pathname}${query}`, { scroll: false });
  };

  const handleSort = (column: string) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    const currentSort = current.get('sort');
    const currentOrder = current.get('order');

    if (currentSort === column && currentOrder === 'asc') {
      current.set('order', 'desc');
    } else {
      current.set('sort', column);
      current.set('order', 'asc');
    }
     const search = current.toString();
    const query = search ? `?${search}` : '';
    router.push(`${pathname}${query}`, { scroll: false });
  }

  const handlePageChange = (page: number) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    current.set('page', String(page));
    const search = current.toString();
    const query = search ? `?${search}` : '';
    router.push(`${pathname}${query}`, { scroll: false });
  };


  const sortedRequests = React.useMemo(() => {
    const sortableRequests = [...requests];
    sortableRequests.sort((a, b) => {
      let valA: any;
      let valB: any;

      switch (sort) {
        case 'proyecto':
          valA = a.offSchedule ? a.projectName || '' : a.proyecto || '';
          valB = b.offSchedule ? b.projectName || '' : b.proyecto || '';
          break;
        case 'area':
          valA = a.area;
          valB = b.area;
          break;
        case 'requester':
          valA = a.requester.name;
          valB = b.requester.name;
          break;
        case 'createdAt':
          valA = new Date(a.createdAt).getTime();
          valB = new Date(b.createdAt).getTime();
          break;
        case 'amount':
          valA = a.amount;
          valB = b.amount;
          break;
        case 'status':
            valA = a.status;
            valB = b.status;
            break;
        default:
          return 0;
      }
      
      if (valA < valB) {
        return order === 'asc' ? -1 : 1;
      }
      if (valA > valB) {
        return order === 'asc' ? 1 : -1;
      }
      return 0;
    });
    return sortableRequests;
  }, [requests, sort, order]);

  const filteredRequests = sortedRequests.filter(request => {
    const statusMatch = disableStatusFilter || statusFilter === 'all' || request.status === statusFilter;
    const areaMatch = areaFilter === 'all' || request.area === areaFilter;
    const searchMatch = !searchQuery || 
        request.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (request.proyecto && request.proyecto.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (request.projectName && request.projectName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        request.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.requester.name.toLowerCase().includes(searchQuery.toLowerCase());

    return statusMatch && areaMatch && searchMatch;
  });

  const totalPages = Math.ceil(filteredRequests.length / ITEMS_PER_PAGE);

  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );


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
      case 'Modificación':
        return 'warning';
      case 'Archived':
        return 'archived';
      default:
        return 'pending';
    }
  };
  
  const SortableHeader = ({ column, label }: { column: string; label: string }) => (
    <Button variant="ghost" onClick={() => handleSort(column)} className="px-1">
      {label}
      <ArrowUpDown className={cn("ml-2 h-4 w-4", sort === column ? 'text-foreground' : 'text-muted-foreground/50')} />
    </Button>
  );

  const translateStatus = (status: BudgetRequest['status']) => {
    switch (status) {
      case 'Approved': return 'Aprobado';
      case 'Rejected': return 'Rechazado';
      case 'Pending': return 'Pendiente';
      case 'En revisión': return 'En revisión';
      case 'Modificación': return 'Modificación';
      case 'Archived': return 'Archivado';
      default: return status;
    }
  }

  const statuses: (BudgetRequest['status'] | 'all')[] = ['all', 'En revisión', 'Pending', 'Approved', 'Rejected', 'Modificación'];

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
      case 'Modificación':
        return 'bg-orange-500 hover:bg-orange-600 text-white';
       case 'Archived':
        return 'bg-purple-500 hover:bg-purple-600 text-white';
      default:
        return '';
    }
  };

  if (isLoading) {
    return (
        <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <div className="rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead><Skeleton className="h-5 w-24" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-32" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-24" /></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(ITEMS_PER_PAGE)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
  }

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
                        {areas.map(d => <SelectItem key={d.name} value={d.name}>{d.name}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
            <div className="sm:col-span-3">
                <Label htmlFor="search-filter" className="text-sm font-medium text-muted-foreground">Búsqueda Rápida:</Label>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        id="search-filter"
                        type="search"
                        placeholder="Buscar por ID, proyecto, área, gestor..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        className="pl-9 h-9"
                    />
                </div>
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
        <div className="relative w-full overflow-auto">
          <Table>
          <TableHeader>
              <TableRow>
                  <TableHead>ID de Solicitud</TableHead>
                  <TableHead className="hidden md:table-cell"><SortableHeader column="proyecto" label="Proyecto" /></TableHead>
                  <TableHead className="hidden lg:table-cell"><SortableHeader column="area" label="Area" /></TableHead>
                  <TableHead className="hidden md:table-cell"><SortableHeader column="requester" label="Gestor" /></TableHead>
                  <TableHead className="hidden lg:table-cell"><SortableHeader column="createdAt" label="Fecha" /></TableHead>
                  <TableHead className="text-right"><SortableHeader column="amount" label="Monto" /></TableHead>
                  <TableHead><SortableHeader column="status" label="Estado" /></TableHead>
                  <TableHead>Acciones</TableHead>
              </TableRow>
          </TableHeader>
          <TableBody>
              {paginatedRequests.length > 0 ? (
                  paginatedRequests.map(request => {
                    const canEdit = currentUser && ((request.status === 'Modificación' && request.requester.email === currentUser.email) || currentUser.role === 'admin');
                    const isApproved = request.status === 'Approved';
                    
                    return (
                        <TableRow key={request.id} onClick={() => router.push(`/requests/${request.id}`)} className="cursor-pointer">
                            <TableCell className="font-medium min-w-[120px]">{request.id}</TableCell>
                            <TableCell className="hidden md:table-cell">{request.offSchedule ? request.projectName : request.proyecto || '-'}</TableCell>
                            <TableCell className="hidden lg:table-cell">{request.area}</TableCell>
                            <TableCell className="hidden md:table-cell">{request.requester.name}</TableCell>
                            <TableCell className="hidden lg:table-cell">
                              {format(new Date(request.createdAt), 'dd/MM/yyyy')}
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
                                {canEdit && (
                                <Button asChild variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); router.push(`/requests/edit/${request.id}`)}}>
                                    <Link href={`/requests/edit/${request.id}`}>
                                        <Edit className="h-4 w-4" />
                                        <span className="sr-only">Modificar Solicitud</span>
                                    </Link>
                                </Button>
                                )}
                                {isApproved && (
                                  <div onClick={(e) => e.stopPropagation()}>
                                    <PrintRequestButton request={request} />
                                  </div>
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

       <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          Página {currentPage} de {totalPages}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage <= 1}
        >
          <ChevronLeft className="mr-2" />
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
        >
          Siguiente
          <ChevronRight className="ml-2" />
        </Button>
      </div>
    </div>
  );
}
