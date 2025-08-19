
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
  Sparkles,
  CalendarDays,
  FileQuestion,
  Link2,
  Target,
  Activity,
  Wrench,
  Users,
  CalendarCheck,
  Building2,
  Eye,
  Handshake,
  Package,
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
import type { BudgetItem, BudgetRequest, Comment, User, Project } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { PrintRequestButton } from '@/components/print-request-button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AdminActions } from '@/components/admin-actions';
import { format } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { SheetHeader, SheetTitle, SheetDescription } from './ui/sheet';
import { Skeleton } from './ui/skeleton';
import { getProjects, getRequests } from '@/lib/data';

type SortConfig = {
  key: keyof BudgetItem | null;
  direction: 'ascending' | 'descending';
};

function CommentItem({ comment }: { comment: Comment }) {
  const [formattedDate, setFormattedDate] = useState('');

  useEffect(() => {
    // Format date on the client to avoid hydration mismatch
    setFormattedDate(format(new Date(comment.createdAt), 'dd/MM/yyyy HH:mm'));
  }, [comment.createdAt]);

  return (
    <li className="flex items-start gap-3">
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
          {formattedDate || '...'}
        </p>
      </div>
    </li>
  );
}

export function RequestDetailsSheet({ request, isPage = false, currentUser }: { request: BudgetRequest, isPage?: boolean, currentUser: User | null }) {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'ascending' });
  const [projectDetails, setProjectDetails] = useState<Project | null>(null);
  const [committedBudget, setCommittedBudget] = useState<number | null>(null);

  const [formattedCreatedAt, setFormattedCreatedAt] = useState('');
  const [formattedStartDate, setFormattedStartDate] = useState('');
  const [formattedEndDate, setFormattedEndDate] = useState('');
  const [formattedMilestoneDates, setFormattedMilestoneDates] = useState<string[][]>([]);
  
  useEffect(() => {
    async function fetchProjectDetails() {
        if (!request.proyecto && !request.offSchedule) return;

        const allProjects = await getProjects();
        const foundProject = allProjects.find(p => p.name === request.proyecto);
        if (foundProject) {
            setProjectDetails(foundProject);

            if (foundProject.assignedAmount != null) {
                const allRequests = await getRequests();
                const committed = allRequests
                    .filter(r => r.proyecto === foundProject.name && (r.status === 'Approved' || r.status === 'Pending' || r.status === 'En revisión') && r.id !== request.id)
                    .reduce((sum, r) => sum + (r.approvedAmount ?? r.amount), 0);
                setCommittedBudget(committed);
            }
        }
    }
    fetchProjectDetails();
  }, [request.id, request.proyecto, request.offSchedule]);

  useEffect(() => {
    setFormattedCreatedAt(format(new Date(request.createdAt), 'dd/MM/yyyy'));
    if (request.startDate) {
        setFormattedStartDate(format(new Date(request.startDate), 'yyyy-MM-dd'));
    }
    if (request.endDate) {
        setFormattedEndDate(format(new Date(request.endDate), 'yyyy-MM-dd'));
    }
    if (request.milestones) {
        setFormattedMilestoneDates(
            request.milestones.map(m => [
                format(new Date(m.startDate), 'dd/MM/yyyy'),
                format(new Date(m.endDate), 'dd/MM/yyyy'),
            ])
        );
    }
  }, [request]);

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
      case 'Modificación':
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
        case 'Modificación': return 'Modificación';
        case 'Archived': return 'Archivado';
        default: return status;
    }
  }
  
  const canEdit = currentUser && ((request.status === 'Modificación' && request.requester.email === currentUser.email) || currentUser.role === 'admin');

  const showAdminActions = currentUser?.role === 'admin';
  
  const SortableHeader = ({ column, label, className }: { column: keyof BudgetItem; label: string, className?: string }) => (
    <Button variant="ghost" onClick={() => requestSort(column)} className={cn("px-1 w-full justify-start", className)}>
      {label}
      <ArrowUpDown className={cn("ml-2 h-4 w-4", sortConfig.key === column ? 'text-foreground' : 'text-muted-foreground/50')} />
    </Button>
  );

  const HeaderComponent = isPage ? CardHeader : SheetHeader;
  const TitleComponent = isPage ? CardTitle : SheetTitle;
  const DescriptionComponent = isPage ? CardDescription : SheetDescription;

  if (!currentUser && showAdminActions) {
    return (
        <div className="flex flex-col gap-6 p-1">
             <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-96 w-full" />
                </CardContent>
            </Card>
        </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-1">
      
       {canEdit && request.status === 'Modificación' && (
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

      <Card>
        <CardHeader>
             <div className="flex w-full items-start justify-end gap-2 flex-shrink-0 mb-4">
                {showAdminActions && <AdminActions requestId={request.id} currentStatus={request.status} />}
                <PrintRequestButton request={request} />
            </div>
            <div>
                <TitleComponent>
                    Solicitud: {request.id}
                </TitleComponent>
                <DescriptionComponent>
                  Solicitado el {formattedCreatedAt || '...'}
                </DescriptionComponent>
            </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            <div className="flex items-center gap-2">
                 <Badge variant={getStatusVariant(request.status)} className="text-sm px-3 py-1">
                    {translateStatus(request.status)}
                </Badge>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                        <Avatar>
                            <AvatarImage src={request.requester.avatarUrl} alt={request.requester.name} />
                            <AvatarFallback>{request.requester.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <CardTitle className="text-base">{request.requester.name}</CardTitle>
                            <CardDescription>Gestor del Área</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-sm text-muted-foreground">
                            <Building className="inline-block mr-2 h-4 w-4" />
                            {request.area}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">
                            <Package className="inline-block mr-2 h-5 w-5" />
                            {request.offSchedule ? request.projectName : request.proyecto || 'N/A'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {projectDetails?.assignedAmount != null ? (
                            <div>
                                <div className="text-xs text-muted-foreground">Presupuesto Asignado</div>
                                <div className="font-bold text-lg">
                                    {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(projectDetails.assignedAmount)}
                                </div>
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">{request.offSchedule ? 'Proyecto fuera de la programación anual.' : 'Proyecto sin presupuesto asignado.'}</p>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Separator />
            
            <div className="grid sm:grid-cols-2 gap-y-4 gap-x-4 text-sm">
                <div className="flex items-start gap-3">
                    <DollarSign className="size-4 text-muted-foreground mt-1 flex-shrink-0" />
                    <div>
                        <div className="font-semibold">Monto Solicitado</div>
                        <div className="text-muted-foreground">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(request.amount)}</div>
                    </div>
                </div>
                 {request.approvedAmount != null && (
                    <div className="flex items-start gap-3">
                        <CheckCircle className="size-4 text-green-500 mt-1 flex-shrink-0" />
                        <div>
                            <div className="font-semibold">Monto Aprobado</div>
                            <div className="text-muted-foreground">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(request.approvedAmount)}</div>
                        </div>
                    </div>
                )}
                 {(request.startDate || request.endDate) && (
                    <div className="flex items-start gap-3 sm:col-span-2">
                        <CalendarDays className="size-4 text-muted-foreground mt-1 flex-shrink-0" />
                        <div>
                            <div className="font-semibold">Período de Ejecución</div>
                            <div className="text-muted-foreground">
                            {formattedStartDate || 'N/A'} - {formattedEndDate || 'N/A'}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <Separator />

            <div className="grid gap-4">
                <div>
                    <h3 className="font-semibold mb-2 text-base flex items-center gap-2">
                        <FileQuestion className="size-5" /> Justificación
                    </h3>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{request.justification}</p>
                </div>
                {request.antecedentes && (
                    <div>
                        <h3 className="font-semibold mb-2 text-base flex items-center gap-2">
                            <FileQuestion className="size-5" /> Antecedentes
                        </h3>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{request.antecedentes}</p>
                    </div>
                )}
                {request.vinculacionPPP && (
                    <div>
                        <h3 className="font-semibold mb-2 text-base flex items-center gap-2">
                            <Link2 className="size-5" /> Vinculación a otros PPP
                        </h3>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{request.vinculacionPPP}</p>
                    </div>
                )}
                {request.general && (
                    <div>
                        <h3 className="font-semibold mb-2 text-base flex items-center gap-2">
                            <Target className="size-5" /> Objetivo General
                        </h3>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{request.general}</p>
                    </div>
                )}
                {request.especificos && (
                    <div>
                        <h3 className="font-semibold mb-2 text-base flex items-center gap-2">
                            <Target className="size-5" /> Objetivos Específicos
                        </h3>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{request.especificos}</p>
                    </div>
                )}
                {request.actividades && (
                    <div>
                        <h3 className="font-semibold mb-2 text-base flex items-center gap-2">
                            <Activity className="size-5" /> Actividades
                        </h3>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{request.actividades}</p>
                    </div>
                )}
                {request.modeloIntervencion && (
                    <div>
                        <h3 className="font-semibold mb-2 text-base flex items-center gap-2">
                            <Wrench className="size-5" /> Modelo de Intervención
                        </h3>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{request.modeloIntervencion}</p>
                    </div>
                )}
                {request.alcance && (
                    <div>
                        <h3 className="font-semibold mb-2 text-base flex items-center gap-2">
                            <Users className="size-5" /> Alcance
                        </h3>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{request.alcance}</p>
                    </div>
                )}
            </div>
             
            {request.supportingDocumentationUrls.length > 0 && (
              <div>
                 <Separator />
                <h3 className="font-semibold mb-2 mt-4 text-base">Documentos de Soporte</h3>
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

      {(request.responsable || request.supervisor || request.areasInvolucradas) && (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2 text-base">
                    <Handshake className="size-5" /> Estructura de Gobernabilidad
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {request.responsable && (
                    <div className="flex items-start gap-2">
                        <Building2 className="size-4 text-muted-foreground mt-1" />
                        <div>
                            <div className="font-semibold">Responsable</div>
                            <div className="text-muted-foreground text-sm">{request.responsable}</div>
                        </div>
                    </div>
                )}
                {request.supervisor && (
                    <div className="flex items-start gap-2">
                        <Eye className="size-4 text-muted-foreground mt-1" />
                        <div>
                            <div className="font-semibold">Supervisor</div>
                            <div className="text-muted-foreground text-sm">{request.supervisor}</div>
                        </div>
                    </div>
                )}
                 {request.areasInvolucradas && (
                    <div className="flex items-start gap-2">
                        <Users className="size-4 text-muted-foreground mt-1" />
                        <div>
                            <div className="font-semibold">Áreas Involucradas</div>
                            <div className="text-muted-foreground text-sm">{request.areasInvolucradas}</div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
      )}

      {request.milestones && request.milestones.length > 0 && (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2 text-base">
                    <CalendarCheck className="size-5" /> Hitos y Cronograma
                </CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Actividad</TableHead>
                            <TableHead className="text-center">Fecha de Inicio</TableHead>
                            <TableHead className="text-center">Fecha de Finalización</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {request.milestones.map((milestone, index) => (
                            <TableRow key={index}>
                                <TableCell>{milestone.activity}</TableCell>
                                <TableCell className="text-center">{formattedMilestoneDates[index]?.[0] || '...'}</TableCell>
                                <TableCell className="text-center">{formattedMilestoneDates[index]?.[1] || '...'}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      )}
      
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
                <TableHead><SortableHeader column="accountId" label="Auxiliar" /></TableHead>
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
                  <CommentItem key={i} comment={comment} />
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
