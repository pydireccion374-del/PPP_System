
'use client';

import Link from 'next/link';
import {
  FileText,
  MessageSquare,
  DollarSign,
  Building,
  User as UserIcon,
  CheckCircle,
  List,
  Hash,
  Briefcase,
  AlertTriangle,
  Edit,
  ArrowUpDown,
  LineChart,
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
import type { BudgetItem, BudgetRequest } from '@/lib/types';
import { AiSuggestionButton } from '@/components/ai-suggestion-button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { PrintRequestButton } from '@/components/print-request-button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AdminActions } from '@/components/admin-actions';
import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { getCurrentUser, projects } from '@/lib/data';
import { SheetHeader, SheetTitle, SheetDescription } from './ui/sheet';

type SortConfig = {
  key: keyof BudgetItem | null;
  direction: 'ascending' | 'descending';
};

export function RequestDetailsSheet({ request, isPage = false }: { request: BudgetRequest, isPage?: boolean }) {
  const currentUser = getCurrentUser();
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'ascending' });

  const sortedItems = useMemo(() => {
    let sortableItems = request.items ? [...request.items] : [];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key!];
        const bValue = b[sortConfig.key!];

        if (aValue === undefined || aValue === null) return 1;
        if (bValue === undefined || bValue === null) return -1;
        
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
  
  const project = projects.find(p => p.name === request.proyecto);

  const SortableHeader = ({ column, label, className }: { column: keyof BudgetItem; label: string, className?: string }) => (
    <Button variant="ghost" onClick={() => requestSort(column)} className={cn("px-1 w-full justify-start", className)}>
      {label}
      <ArrowUpDown className={cn("ml-2 h-4 w-4", sortConfig.key === column ? 'text-foreground' : 'text-muted-foreground/50')} />
    </Button>
  );

  const HeaderComponent = isPage ? CardHeader : SheetHeader;
  const TitleComponent = isPage ? CardTitle : SheetTitle;
  const DescriptionComponent = isPage ? CardDescription : SheetDescription;


  return (
    <div className="flex flex-col gap-6 p-1">
      {/* Remove HeaderComponent and its contents to move title to Card */}
      
       {canEdit && request.status === 'Requiere Modificación' && (
        <Alert variant="warning">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Acción Requerida</AlertTitle>
            <AlertDescription className="flex justify-between items-center">
                Esta solicitud ha sido devuelta. Revise los comentarios y realice los ajustes.
                 <Button asChild size="sm">
                    <Link href={`/requests/edit/${request.id}`}>
                        <Edit className="mr-2 h-4 w-4" />
                        Modificar
                    </Link>
                </Button>
            </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content column */}
        <div className="lg:col-span-2 flex flex-col gap-6">
           <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <TitleComponent>
                        Solicitud: {request.id}
                    </TitleComponent>
                    <div className="flex items-center gap-2">
                        <Badge variant={getStatusVariant(request.status)} className="text-sm px-3 py-1">
                            {translateStatus(request.status)}
                        </Badge>
                         <PrintRequestButton request={request} />
                    </div>
                </div>
                 <DescriptionComponent>
                  Solicitado el {format(new Date(request.createdAt), 'dd/MM/yyyy')} por {request.requester.name}
                </DescriptionComponent>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <DollarSign className="size-4 text-muted-foreground" />
                    <div>
                      <span className="font-semibold text-base">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(request.amount)}</span>
                      <div className="text-xs text-muted-foreground">Solicitado</div>
                    </div>
                  </div>
                  {request.assignedAmount != null && (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="size-4 text-green-500" />
                      <div>
                        <span className="font-semibold text-base">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(request.assignedAmount)}</span>
                        <div className="text-xs text-muted-foreground">Asignado</div>
                      </div>
                    </div>
                  )}
                </div>
                <Separator />
                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-start gap-2">
                        <Building className="size-4 text-muted-foreground mt-1" />
                        <div>
                            <div className="font-semibold">Área</div>
                            <div className="text-muted-foreground">{request.area}</div>
                        </div>
                    </div>
                    {request.proyecto && (
                        <div className="flex items-start gap-2">
                            <Briefcase className="size-4 text-muted-foreground mt-1" />
                            <div>
                                <div className="font-semibold">Proyecto</div>
                                <div className="text-muted-foreground">{request.proyecto}</div>
                            </div>
                        </div>
                    )}
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-base">Justificación</h3>
                  <p className="text-sm text-muted-foreground">{request.justification}</p>
                </div>
                 {showAdminActions && (
                    <>
                      <Separator />
                      <div>
                        <h3 className="font-semibold mb-2 text-base">Acciones de Administrador</h3>
                        <AdminActions requestId={request.id} currentStatus={request.status} />
                      </div>
                    </>
                  )}
                {request.supportingDocumentationUrls.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2 text-base">Documentos de Soporte</h3>
                    <div className="flex flex-col gap-2">
                      {request.supportingDocumentationUrls.map((url, i) => (
                        <a href={url} target="_blank" rel="noopener noreferrer" key={i} className="flex items-center gap-2 text-primary hover:underline text-sm">
                          <FileText className="size-4" />
                          <span>Documento {i + 1}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar Column */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          {showAiButton && <AiSuggestionButton request={request} />}
        </div>
      </div>
      
      {/* Full-width cards below the columns */}
       <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2 text-base">
            <Hash className="size-5" /> Rubros Solicitados
          </CardTitle>
        </CardHeader>
        <CardContent>
           <Table>
            <TableHeader>
              <TableRow>
                <TableHead><SortableHeader column="accountId" label="Código" /></TableHead>
                <TableHead><SortableHeader column="name" label="Denominación" /></TableHead>
                <TableHead><SortableHeader column="detail" label="Detalle" /></TableHead>
                <TableHead className="text-center"><SortableHeader column="quantity" label="Cant."/></TableHead>
                <TableHead className="text-right"><SortableHeader column="unitPrice" label="Precio Unit." className="justify-end"/></TableHead>
                <TableHead className="text-right"><SortableHeader column="total" label="Total" className="justify-end"/></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedItems.map((item, index) => (
                <TableRow key={index}>
                  <TableCell className="text-xs">{item.accountId}</TableCell>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.detail}</TableCell>
                  <TableCell className="text-center">{item.quantity}</TableCell>
                  <TableCell className="text-right">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.unitPrice)}</TableCell>
                  <TableCell className="text-right font-medium">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.total)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2 text-base">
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
                    <Avatar className="size-8">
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
                      <p className="font-semibold text-sm">{comment.user.name}</p>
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
  );
}
