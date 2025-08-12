
'use client';

import { notFound, redirect } from 'next/navigation';
import { getRequestById, historicalData, getCurrentUser } from '@/lib/data';
import Link from 'next/link';
import {
  ArrowLeft,
  FileText,
  MessageSquare,
  DollarSign,
  Building,
  User as UserIcon,
  CheckCircle,
  List,
  Printer,
  Hash,
  Briefcase,
  AlertTriangle,
  Edit,
  Trash2,
  Archive,
  ArrowLeftCircle,
  ArrowUpDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { HistoricalChart } from '@/components/historical-chart';
import type { BudgetItem, BudgetRequest } from '@/lib/types';
import { AiSuggestionButton } from '@/components/ai-suggestion-button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PrintRequestButton } from '@/components/print-request-button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AdminActions } from '@/components/admin-actions';
import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';


type SortConfig = {
  key: keyof BudgetItem | null;
  direction: 'ascending' | 'descending';
};


export default function RequestDetailPage({ params }: { params: { id: string } }) {
  const request = getRequestById(params.id);
  const currentUser = getCurrentUser();
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'ascending' });

  if (!request) {
    notFound();
  }

  const sortedItems = useMemo(() => {
    let sortableItems = request.items ? [...request.items] : [];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key!];
        const bValue = b[sortConfig.key!];

        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [request.items, sortConfig]);

  const requestSort = (key: keyof BudgetItem) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };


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
  
  const showAiButton = (request.status === 'Pending' || request.status === 'En revisión');
  
  const canEdit = (request.status === 'Requiere Modificación' && request.requester.email === currentUser.email) || currentUser.role === 'admin';

  const showAdminActions = currentUser.role === 'admin';
  
  // Use project-specific historical data if available, otherwise fall back to area data, then general data.
  const chartData = historicalData[request.proyecto || ''] || historicalData[request.area] || historicalData['general'];

  const SortableHeader = ({ column, label }: { column: keyof BudgetItem; label: string }) => (
    <Button variant="ghost" onClick={() => requestSort(column)} className="px-1 w-full justify-start">
      {label}
      <ArrowUpDown className={cn("ml-2 h-4 w-4", sortConfig.key === column ? 'text-foreground' : 'text-muted-foreground/50')} />
    </Button>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Button asChild variant="outline" size="sm">
          <Link href="/requests">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Solicitudes
          </Link>
        </Button>
        {(request.status === 'Approved' || request.status === 'Archived') && <PrintRequestButton request={request} />}
      </div>

       {canEdit && request.status === 'Requiere Modificación' && (
        <Alert variant="warning">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Acción Requerida</AlertTitle>
            <AlertDescription className="flex justify-between items-center">
                Esta solicitud ha sido devuelta para modificación. Revise los comentarios y realice los ajustes necesarios.
                 <Button asChild>
                    <Link href={`/requests/edit/${request.id}`}>
                        <Edit className="mr-2 h-4 w-4" />
                        Modificar Solicitud
                    </Link>
                </Button>
            </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 flex flex-col gap-6">
          <Card>
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="font-headline text-2xl">{request.id}: {request.proyecto || request.area}</CardTitle>
                <CardDescription>
                  Solicitado el {format(new Date(request.createdAt), 'dd/MM/yyyy')}
                </CardDescription>
              </div>
              <Badge variant={getStatusVariant(request.status)} className="text-base px-4 py-1">
                {translateStatus(request.status)}
              </Badge>
            </CardHeader>
            <CardContent className="grid gap-4">
               <div className="grid sm:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                    <DollarSign className="size-4 text-muted-foreground" />
                    <div>
                        <span className="font-semibold text-lg">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(request.amount)}</span>
                        <div className="text-xs text-muted-foreground">Solicitado</div>
                    </div>
                </div>
                {request.assignedAmount != null && (
                    <div className="flex items-center gap-2">
                        <CheckCircle className="size-4 text-green-500" />
                         <div>
                            <span className="font-semibold text-lg">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(request.assignedAmount)}</span>
                            <div className="text-xs text-muted-foreground">Asignado</div>
                        </div>
                    </div>
                )}
                <div className="flex items-center gap-2">
                    <Building className="size-4 text-muted-foreground" />
                    <span>{request.area}</span>
                </div>
                 {request.proyecto && (
                    <div className="flex items-center gap-2">
                        <Briefcase className="size-4 text-muted-foreground" />
                        <span>{request.proyecto}</span>
                    </div>
                )}
                 <div className="flex items-center gap-2">
                    <UserIcon className="size-4 text-muted-foreground" />
                    <span>{request.requester.name}</span>
                </div>
               </div>
              <Separator />
              <div>
                <h3 className="font-semibold mb-2">Justificación</h3>
                <p className="text-muted-foreground">{request.justification}</p>
              </div>
              {request.supportingDocumentationUrls.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Documentos de Soporte</h3>
                  <div className="flex flex-col gap-2">
                    {request.supportingDocumentationUrls.map((url, i) => (
                      <a href={url} target="_blank" rel="noopener noreferrer" key={i} className="flex items-center gap-2 text-primary hover:underline">
                        <FileText className="size-4" />
                        <span>Documento {i + 1}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

           <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2">
                        <List className="size-5" /> Rubros Solicitados
                    </CardTitle>
                </CardHeader>
                <CardContent>
                   {request.items && request.items.length > 0 ? (
                     <div className="rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>
                                        <div className="flex items-center gap-1">
                                           <Hash className="size-3" /> Código
                                        </div>
                                    </TableHead>
                                    <TableHead>
                                      <SortableHeader column="name" label="Denominación" />
                                    </TableHead>
                                    <TableHead>Detalle</TableHead>
                                    <TableHead className="text-center">Cantidad</TableHead>
                                    <TableHead className="text-right">
                                       <SortableHeader column="total" label="Total (DOP)" />
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sortedItems.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-mono text-xs">{item.accountId}</TableCell>
                                        <TableCell className="font-medium">{item.name}</TableCell>
                                        <TableCell>{item.detail}</TableCell>
                                        <TableCell className="text-center">{item.quantity}</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.total)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                   ) : (
                    <p className="text-muted-foreground text-sm">No se detallaron rubros para esta solicitud.</p>
                   )}
                </CardContent>
            </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <MessageSquare className="size-5" /> Comentarios e Historial
              </CardTitle>
            </CardHeader>
            <CardContent>
              {request.comments.length > 0 ? (
                <ul className="space-y-4">
                  {request.comments
                    .slice()
                    .reverse()
                    .map((comment, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <Avatar>
                          <AvatarImage
                            src={comment.user.avatarUrl}
                            alt={comment.user.name}
                            data-ai-hint="person"
                          />
                          <AvatarFallback>
                            {comment.user.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{comment.user.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {comment.text}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {format(new Date(comment.createdAt), 'dd/MM/yyyy HH:mm')}
                          </p>
                        </div>
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="text-muted-foreground text-sm">Aún no hay comentarios.</p>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-1 flex flex-col gap-6">
          {showAdminActions && (
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Acciones de Administrador</CardTitle>
                </CardHeader>
                <CardContent>
                    <AdminActions requestId={request.id} currentStatus={request.status} />
                </CardContent>
            </Card>
           )}
          {showAiButton && <AiSuggestionButton request={request} />}
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Datos Históricos</CardTitle>
              <CardDescription>
                Comparación de presupuesto para {request.proyecto || request.area}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {chartData ? (
                  <HistoricalChart data={chartData} />
              ) : (
                  <p className="text-sm text-muted-foreground">No hay datos históricos disponibles.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
