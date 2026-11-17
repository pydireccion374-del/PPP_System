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
import type { BudgetRequest, AreaDetails, User } from '@/lib/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from './ui/button';
import {
  Edit,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Inbox,
  Download,
  FilterX,
  FileSearch,
  Archive,
  Eye,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Label } from './ui/label';
import { format } from 'date-fns';
import { Input } from './ui/input';
import { PrintRequestButton } from '@/components/print-request-button';
import { useDebouncedCallback } from 'use-debounce';
import { Checkbox } from './ui/checkbox';
import { Sheet, SheetContent } from './ui/sheet';
import { RequestDetailsSheet } from './request-details-sheet';
import { exportCsvWithBom } from '@/lib/poa-calculations';
import { bulkUpdateRequestStatusAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

interface RequestListProps {
  requests: BudgetRequest[];
  currentUser: User | null;
  areas?: AreaDetails[];
  searchParams?: { [key: string]: string | string[] | undefined };
  type?: 'standard' | 'off-schedule';
  disableStatusFilter?: boolean;
  disableAreaFilter?: boolean;
}

export function RequestList({
  requests,
  currentUser,
  areas,
  type = 'standard',
  disableStatusFilter = false,
  disableAreaFilter = false,
}: RequestListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const pageSearchParams = useSearchParams();
  const { toast } = useToast();

  const statusFilter = pageSearchParams.get('status') || 'all';
  const areaFilter = disableAreaFilter ? 'all' : pageSearchParams.get('area') || 'all';
  const searchQuery = pageSearchParams.get('q') || '';
  const fromDate = pageSearchParams.get('from') || '';
  const toDate = pageSearchParams.get('to') || '';
  const sort = pageSearchParams.get('sort') || 'createdAt';
  const order = pageSearchParams.get('order') || 'desc';
  const currentPage = Math.max(1, Number(pageSearchParams.get('page')) || 1);
  const itemsPerPage = Number(pageSearchParams.get('limit')) || 10;

  const [previewRequestId, setPreviewRequestId] = React.useState<string | null>(null);
  const [selectedIds, setSelectedIds] = React.useState<Record<string, boolean>>({});
  const [isBulkPending, startBulkTransition] = React.useTransition();

  const previewRequest = React.useMemo(
    () => (previewRequestId ? requests.find((r) => r.id === previewRequestId) || null : null),
    [previewRequestId, requests]
  );

  const createQueryString = React.useCallback(
    (paramsToUpdate: Record<string, string>) => {
      const current = new URLSearchParams(Array.from(pageSearchParams.entries()));
      Object.entries(paramsToUpdate).forEach(([name, value]) => {
        if (value === 'all' || !value) {
          current.delete(name);
        } else {
          current.set(name, value);
        }
      });
      return current.toString();
    },
    [pageSearchParams]
  );

  const handleFilterChange = (
    filterType: 'status' | 'area' | 'from' | 'to' | 'limit',
    value: string
  ) => {
    const queryString = createQueryString({ [filterType]: value, page: '1' });
    router.push(`${pathname}?${queryString}`, { scroll: false });
  };

  const handleDebouncedSearch = useDebouncedCallback((value: string) => {
    const queryString = createQueryString({ q: value, page: '1' });
    router.push(`${pathname}?${queryString}`, { scroll: false });
  }, 300);

  const handleClearFilters = () => {
    const current = new URLSearchParams(Array.from(pageSearchParams.entries()));
    ['status', 'area', 'q', 'from', 'to', 'page'].forEach((key) => current.delete(key));
    const qs = current.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleSort = (column: string) => {
    const newOrder = sort === column && order === 'asc' ? 'desc' : 'asc';
    const queryString = createQueryString({ sort: column, order: newOrder });
    router.push(`${pathname}?${queryString}`, { scroll: false });
  };

  const handlePageChange = (page: number) => {
    const queryString = createQueryString({ page: String(page) });
    router.push(`${pathname}?${queryString}`, { scroll: false });
  };

  const filteredRequests = React.useMemo(() => {
    const typeFiltered = requests.filter((r) =>
      type === 'standard' ? !r.offSchedule : r.offSchedule
    );

    const searchFiltered = typeFiltered.filter((request) => {
      const statusMatch =
        disableStatusFilter || statusFilter === 'all' || request.status === statusFilter;
      const searchMatch =
        !searchQuery ||
        request.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (request.proyecto && request.proyecto.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (request.projectName &&
          request.projectName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        request.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.requester.name.toLowerCase().includes(searchQuery.toLowerCase());

      const reqTime = new Date(request.createdAt).getTime();
      const fromMatch = !fromDate || reqTime >= new Date(`${fromDate}T00:00:00`).getTime();
      const toMatch = !toDate || reqTime <= new Date(`${toDate}T23:59:59.999`).getTime();

      return statusMatch && searchMatch && fromMatch && toMatch;
    });

    const sorted = searchFiltered.sort((a, b) => {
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

    return sorted;
  }, [requests, type, disableStatusFilter, statusFilter, searchQuery, fromDate, toDate, sort, order]);

  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
  const safeCurrentPage = totalPages === 0 ? 1 : Math.min(currentPage, totalPages);
  const paginatedRequests = filteredRequests.slice(
    (safeCurrentPage - 1) * itemsPerPage,
    safeCurrentPage * itemsPerPage
  );

  const isAdmin = currentUser?.role === 'admin';
  const selectedIdsList = React.useMemo(
    () =>
      Object.entries(selectedIds)
        .filter(([, checked]) => checked)
        .map(([id]) => id),
    [selectedIds]
  );

  const allPageSelected =
    paginatedRequests.length > 0 &&
    paginatedRequests.every((r) => Boolean(selectedIds[r.id]));

  const toggleSelectAllOnPage = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = { ...prev };
      paginatedRequests.forEach((r) => {
        if (checked) {
          next[r.id] = true;
        } else {
          delete next[r.id];
        }
      });
      return next;
    });
  };

  const handleBulkAction = (status: 'En revisión' | 'Archived') => {
    if (selectedIdsList.length === 0) return;
    startBulkTransition(async () => {
      const res = await bulkUpdateRequestStatusAction(selectedIdsList, status);
      if (res.success) {
        toast({
          title:
            status === 'En revisión'
              ? 'Solicitudes marcadas En revisión'
              : 'Solicitudes archivadas',
          description: `Se actualizaron ${res.updatedCount} solicitud(es).`,
        });
        setSelectedIds({});
        router.refresh();
      } else {
        toast({
          variant: 'destructive',
          title: 'No se pudo completar la acción en lote',
          description: res.error || 'Intente nuevamente.',
        });
      }
    });
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Tipo',
      'Proyecto',
      'Área',
      'Gestor',
      'Fecha Solicitud',
      'Monto Solicitado (DOP)',
      'Monto Aprobado (DOP)',
      'Estado',
    ];
    const rows = filteredRequests.map((req) => [
      req.id,
      req.offSchedule ? 'Fuera de POA' : 'POA',
      req.offSchedule ? req.projectName || '' : req.proyecto || '',
      req.area,
      req.requester.name,
      format(new Date(req.createdAt), 'dd/MM/yyyy'),
      req.amount,
      req.approvedAmount ?? '',
      translateStatus(req.status),
    ]);
    exportCsvWithBom(
      `solicitudes_${type === 'standard' ? 'poa' : 'fuera_poa'}.csv`,
      headers,
      rows
    );
  };

  const getStatusVariant = (
    status: BudgetRequest['status']
  ): 'success' | 'destructive' | 'warning' | 'pending' | 'in-review' | 'archived' => {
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
      <ArrowUpDown
        className={cn(
          'ml-2 h-4 w-4',
          sort === column ? 'text-foreground' : 'text-muted-foreground/50'
        )}
      />
    </Button>
  );

  const translateStatus = (status: BudgetRequest['status']) => {
    switch (status) {
      case 'Approved':
        return 'Aprobado';
      case 'Rejected':
        return 'Rechazado';
      case 'Pending':
        return 'Pendiente';
      case 'En revisión':
        return 'En revisión';
      case 'Modificación':
        return 'Modificación';
      case 'Archived':
        return 'Archivado';
      default:
        return status;
    }
  };

  const statuses: (BudgetRequest['status'] | 'all')[] = [
    'all',
    'En revisión',
    'Pending',
    'Approved',
    'Rejected',
    'Modificación',
  ];

  const getStatusFilterClass = (status: BudgetRequest['status'] | 'all') => {
    if (statusFilter !== status) return 'bg-transparent hover:bg-muted/60';
    if (status === 'all' && statusFilter === 'all') {
      return 'bg-primary text-primary-foreground border-primary hover:bg-primary/90';
    }

    switch (status) {
      case 'Approved':
        return 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-200';
      case 'Rejected':
        return 'border-red-300 bg-red-50 text-red-900 hover:bg-red-100 dark:border-red-700 dark:bg-red-950/70 dark:text-red-200';
      case 'En revisión':
        return 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/70 dark:text-amber-200';
      case 'Pending':
        return 'border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';
      case 'Modificación':
        return 'border-orange-300 bg-orange-50 text-orange-900 hover:bg-orange-100 dark:border-orange-700 dark:bg-orange-950/70 dark:text-orange-200';
      case 'Archived':
        return 'border-purple-300 bg-purple-50 text-purple-900 hover:bg-purple-100 dark:border-purple-700 dark:bg-purple-950/70 dark:text-purple-200';
      default:
        return '';
    }
  };

  const hasLocalFilters =
    (!disableStatusFilter && statusFilter !== 'all') ||
    (!disableAreaFilter && areaFilter !== 'all') ||
    Boolean(searchQuery) ||
    Boolean(fromDate) ||
    Boolean(toDate);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 w-full">
          {!disableAreaFilter && areas && (
            <div>
              <Label
                htmlFor={`area-filter-${type}`}
                className="text-xs font-medium text-muted-foreground"
              >
                Área:
              </Label>
              <Select
                value={areaFilter}
                onValueChange={(value) => handleFilterChange('area', value)}
              >
                <SelectTrigger id={`area-filter-${type}`} className="w-full h-9">
                  <SelectValue placeholder="Filtrar por área" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las Áreas</SelectItem>
                  {areas.map((d) => (
                    <SelectItem key={d.id} value={d.name}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className={cn(!disableAreaFilter && areas ? 'lg:col-span-1' : 'sm:col-span-2')}>
            <Label
              htmlFor={`search-filter-${type}`}
              className="text-xs font-medium text-muted-foreground"
            >
              Búsqueda Rápida:
            </Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id={`search-filter-${type}`}
                type="search"
                placeholder="ID, proyecto, área, gestor..."
                defaultValue={searchQuery}
                onChange={(e) => handleDebouncedSearch(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
          </div>
          <div>
            <Label
              htmlFor={`from-filter-${type}`}
              className="text-xs font-medium text-muted-foreground"
            >
              Desde:
            </Label>
            <Input
              id={`from-filter-${type}`}
              type="date"
              value={fromDate}
              onChange={(e) => handleFilterChange('from', e.target.value)}
              className="h-9"
            />
          </div>
          <div>
            <Label
              htmlFor={`to-filter-${type}`}
              className="text-xs font-medium text-muted-foreground"
            >
              Hasta:
            </Label>
            <Input
              id={`to-filter-${type}`}
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => handleFilterChange('to', e.target.value)}
              className="h-9"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          {!disableStatusFilter ? (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-muted-foreground">Estado:</span>
              {statuses.map((s) => (
                <Button
                  key={s}
                  variant="outline"
                  size="sm"
                  onClick={() => handleFilterChange('status', s)}
                  className={cn('capitalize h-8 px-3', getStatusFilterClass(s))}
                >
                  {s === 'all' ? 'Todos' : translateStatus(s as BudgetRequest['status'])}
                </Button>
              ))}
            </div>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2 ml-auto">
            {hasLocalFilters && (
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                <FilterX className="mr-1.5 h-4 w-4" />
                Limpiar filtros
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              disabled={filteredRequests.length === 0}
            >
              <Download className="mr-1.5 h-4 w-4" />
              CSV
            </Button>
          </div>
        </div>

        {isAdmin && selectedIdsList.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2">
            <span className="text-sm font-medium">
              {selectedIdsList.length}{' '}
              {selectedIdsList.length === 1
                ? 'solicitud seleccionada'
                : 'solicitudes seleccionadas'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isBulkPending}
                onClick={() => handleBulkAction('En revisión')}
              >
                <FileSearch className="mr-1.5 h-4 w-4" />
                Marcar En revisión
              </Button>
              {!disableStatusFilter && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isBulkPending}
                  onClick={() => handleBulkAction('Archived')}
                >
                  <Archive className="mr-1.5 h-4 w-4" />
                  Archivar seleccionadas
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isBulkPending}
                onClick={() => setSelectedIds({})}
              >
                Deseleccionar
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-lg border">
        <div className="relative w-full overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {isAdmin && (
                  <TableHead className="w-[40px]" onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={allPageSelected}
                      onCheckedChange={(checked) => toggleSelectAllOnPage(Boolean(checked))}
                      aria-label="Seleccionar página"
                    />
                  </TableHead>
                )}
                <TableHead>ID de Solicitud</TableHead>
                <TableHead className="hidden md:table-cell">
                  <SortableHeader column="proyecto" label="Proyecto" />
                </TableHead>
                <TableHead className="hidden lg:table-cell">
                  <SortableHeader column="area" label="Área" />
                </TableHead>
                <TableHead className="hidden md:table-cell">
                  <SortableHeader column="requester" label="Gestor" />
                </TableHead>
                <TableHead className="hidden lg:table-cell">
                  <SortableHeader column="createdAt" label="Fecha" />
                </TableHead>
                <TableHead className="text-right">
                  <SortableHeader column="amount" label="Monto" />
                </TableHead>
                <TableHead>
                  <SortableHeader column="status" label="Estado" />
                </TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedRequests.length > 0 ? (
                paginatedRequests.map((request) => {
                  const canEdit =
                    currentUser &&
                    ((request.status === 'Modificación' &&
                      request.requester.email === currentUser.email) ||
                      currentUser.role === 'admin');
                  const isApproved = request.status === 'Approved';
                  const editUrl = request.offSchedule
                    ? `/requests/edit-off-schedule/${request.id}`
                    : `/requests/edit/${request.id}`;

                  return (
                    <TableRow
                      key={request.id}
                      onClick={() => setPreviewRequestId(request.id)}
                      className="cursor-pointer even:bg-muted/20 hover:bg-muted/50 transition-colors"
                    >
                      {isAdmin && (
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            checked={Boolean(selectedIds[request.id])}
                            onCheckedChange={(checked) =>
                              setSelectedIds((prev) => ({
                                ...prev,
                                [request.id]: Boolean(checked),
                              }))
                            }
                            aria-label={`Seleccionar ${request.id}`}
                          />
                        </TableCell>
                      )}
                      <TableCell className="font-mono text-xs font-semibold whitespace-nowrap min-w-[110px]">
                        {request.id}
                      </TableCell>
                      <TableCell className="hidden md:table-cell max-w-[260px]">
                        <span
                          className="line-clamp-2"
                          title={request.offSchedule ? request.projectName : request.proyecto || '-'}
                        >
                          {request.offSchedule ? request.projectName : request.proyecto || '-'}
                        </span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell max-w-[220px]">
                        <span className="line-clamp-2 text-muted-foreground" title={request.area}>
                          {request.area}
                        </span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell whitespace-nowrap">
                        {request.requester.name}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell whitespace-nowrap tabular-nums text-muted-foreground">
                        {format(new Date(request.createdAt), 'dd/MM/yyyy')}
                      </TableCell>
                      <TableCell className="text-right font-medium whitespace-nowrap tabular-nums">
                        {new Intl.NumberFormat('es-DO', {
                          style: 'currency',
                          currency: request.currency,
                        }).format(request.amount)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(request.status)}>
                          {translateStatus(request.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div
                          className="flex items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button
                            asChild
                            variant="ghost"
                            size="icon"
                            title="Abrir en página completa"
                          >
                            <Link href={`/requests/${request.id}`}>
                              <Eye className="h-4 w-4" />
                              <span className="sr-only">Ver Detalle Completo</span>
                            </Link>
                          </Button>
                          {canEdit && (
                            <Button asChild variant="ghost" size="icon" title="Modificar Solicitud">
                              <Link href={editUrl}>
                                <Edit className="h-4 w-4" />
                                <span className="sr-only">Modificar Solicitud</span>
                              </Link>
                            </Button>
                          )}
                          {isApproved && <PrintRequestButton request={request} />}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={isAdmin ? 9 : 8} className="h-40 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                      <div className="rounded-full bg-muted p-3">
                        <Inbox className="h-6 w-6 text-muted-foreground/70" />
                      </div>
                      <p className="text-sm font-medium text-foreground/80">
                        No se encontraron solicitudes
                      </p>
                      <p className="text-xs max-w-xs">
                        No hay solicitudes que coincidan con los filtros o búsqueda aplicados.
                      </p>
                      {hasLocalFilters && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleClearFilters}
                          className="mt-1"
                        >
                          <FilterX className="mr-1.5 h-3.5 w-3.5" />
                          Limpiar filtros
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-4">
        <div className="text-sm text-muted-foreground">
          {totalPages === 0
            ? 'Sin resultados para mostrar'
            : `Página ${safeCurrentPage} de ${totalPages} (${filteredRequests.length} solicitudes)`}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground hidden sm:inline">Filas:</span>
            <Select
              value={String(itemsPerPage)}
              onValueChange={(val) => handleFilterChange('limit', val)}
            >
              <SelectTrigger className="h-8 w-[72px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(safeCurrentPage - 1)}
            disabled={safeCurrentPage <= 1 || totalPages === 0}
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(safeCurrentPage + 1)}
            disabled={safeCurrentPage >= totalPages || totalPages === 0}
          >
            Siguiente
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>

      <Sheet
        open={Boolean(previewRequest)}
        onOpenChange={(open) => {
          if (!open) setPreviewRequestId(null);
        }}
      >
        <SheetContent className="w-full sm:max-w-3xl overflow-y-auto p-4 sm:p-6">
          {previewRequest && (
            <RequestDetailsSheet
              request={previewRequest}
              inSheet={true}
              currentUser={currentUser}
              onStatusChanged={() => {
                router.refresh();
              }}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

