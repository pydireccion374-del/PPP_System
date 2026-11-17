'use client';

import Link from 'next/link';
import {
  FileText,
  MessageSquare,
  DollarSign,
  Building,
  CheckCircle,
  Hash,
  AlertTriangle,
  Edit,
  ArrowUpDown,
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
  Inbox,
  Copy,
  ExternalLink,
  Send,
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
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { BudgetItem, BudgetRequest, Comment, User, Project } from '@/lib/types';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from './ui/table';
import { PrintRequestButton } from '@/components/print-request-button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AdminActions } from '@/components/admin-actions';
import { AiSuggestionButton } from '@/components/ai-suggestion-button';
import { format } from 'date-fns';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { cn } from '@/lib/utils';
import { SheetHeader, SheetTitle, SheetDescription } from './ui/sheet';
import { getProjects, getRequests } from '@/lib/data';
import { Textarea } from './ui/textarea';
import { addRequestCommentAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

type SortConfig = {
  key: keyof BudgetItem | null;
  direction: 'ascending' | 'descending';
};

const formatDOP = (value: number) =>
  new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(value);

function CommentItem({ comment }: { comment: Comment }) {
  const [formattedDate, setFormattedDate] = useState('');

  useEffect(() => {
    setFormattedDate(format(new Date(comment.createdAt), 'dd/MM/yyyy HH:mm'));
  }, [comment.createdAt]);

  return (
    <li className="flex items-start gap-3 rounded-lg border bg-muted/20 p-3">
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
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="font-semibold text-sm">{comment.user.name}</p>
          <p className="text-xs text-muted-foreground whitespace-nowrap">
            {formattedDate || '...'}
          </p>
        </div>
        <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">
          {comment.text}
        </p>
      </div>
    </li>
  );
}

export function RequestDetailsSheet({
  request,
  isPage = false,
  inSheet = false,
  currentUser,
  onStatusChanged,
}: {
  request: BudgetRequest;
  isPage?: boolean;
  inSheet?: boolean;
  currentUser: User | null;
  onStatusChanged?: () => void;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'ascending' });
  const [projectDetails, setProjectDetails] = useState<Project | null>(null);
  const [committedBudget, setCommittedBudget] = useState<number | null>(null);
  const [localComments, setLocalComments] = useState<Comment[]>(request.comments || []);
  const [commentDraft, setCommentDraft] = useState('');
  const [isCommentPending, startCommentTransition] = useTransition();

  const [formattedCreatedAt, setFormattedCreatedAt] = useState('');
  const [formattedStartDate, setFormattedStartDate] = useState('');
  const [formattedEndDate, setFormattedEndDate] = useState('');
  const [formattedMilestoneDates, setFormattedMilestoneDates] = useState<string[][]>([]);

  useEffect(() => {
    setLocalComments(request.comments || []);
  }, [request.id, request.comments]);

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
    const sortableItems = request.items ? [...request.items] : [];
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

  const itemsTotal = useMemo(
    () => sortedItems.reduce((sum, item) => sum + (item.total || 0), 0),
    [sortedItems]
  );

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
  };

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

  const availableBudget =
    projectDetails?.assignedAmount != null && committedBudget !== null
      ? projectDetails.assignedAmount - committedBudget
      : null;

  const effectiveRequestAmount = request.approvedAmount ?? request.amount;
  const assignedAmount = projectDetails?.assignedAmount ?? null;
  const budgetUsageAfterRequest =
    assignedAmount && assignedAmount > 0 && committedBudget !== null
      ? ((committedBudget + effectiveRequestAmount) / assignedAmount) * 100
      : null;
  const exceedsAvailable = availableBudget !== null && effectiveRequestAmount > availableBudget;

  const progressIndicatorColor =
    budgetUsageAfterRequest === null
      ? 'bg-primary'
      : exceedsAvailable || budgetUsageAfterRequest > 100
        ? 'bg-destructive'
        : budgetUsageAfterRequest > 80
          ? 'bg-amber-500'
          : 'bg-emerald-500';

  const editUrl = request.offSchedule
    ? `/requests/edit-off-schedule/${request.id}`
    : `/requests/edit/${request.id}`;

  const cloneUrl = request.offSchedule
    ? `/requests/new-off-schedule?cloneFrom=${encodeURIComponent(request.id)}`
    : `/requests/new?cloneFrom=${encodeURIComponent(request.id)}`;

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentDraft.trim();
    if (!trimmed) return;

    startCommentTransition(async () => {
      const res = await addRequestCommentAction(request.id, trimmed);
      if (res.success && res.comment) {
        setLocalComments((prev) => [...prev, res.comment!]);
        setCommentDraft('');
        toast({
          title: 'Comentario agregado',
          description: 'Tu observación quedó registrada en el historial.',
        });
        router.refresh();
      } else {
        toast({
          variant: 'destructive',
          title: 'Error al comentar',
          description: res.error || 'No se pudo guardar el comentario.',
        });
      }
    });
  };

  const milestonesCount = request.milestones?.length || 0;

  return (
    <div className="flex flex-col gap-6 p-1">
      {canEdit && request.status === 'Modificación' && (
        <Alert variant="warning">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Acción Requerida</AlertTitle>
          <AlertDescription className="flex flex-wrap justify-between items-center gap-2">
            <span>Esta solicitud ha sido devuelta. Revise los comentarios y realice los ajustes.</span>
            <Button asChild size="sm">
              <Link href={editUrl}>
                <Edit className="mr-2 h-4 w-4" />
                Modificar
              </Link>
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <HeaderComponent className={cn(!isPage && "p-6 pb-4 text-left")}>
          <div className="flex w-full flex-wrap items-center justify-between gap-2 flex-shrink-0 mb-3">
            <AiSuggestionButton
              request={request}
              assignedBudget={assignedAmount}
              availableBudget={availableBudget}
            />
            <div className="flex flex-wrap items-center gap-2 ml-auto">
              {inSheet && (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/requests/${request.id}`}>
                    <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                    Página completa
                  </Link>
                </Button>
              )}
              <Button asChild variant="outline" size="sm">
                <Link href={cloneUrl}>
                  <Copy className="mr-1.5 h-3.5 w-3.5" />
                  Duplicar
                </Link>
              </Button>
              {showAdminActions && (
                <AdminActions
                  requestId={request.id}
                  request={request}
                  availableBudget={availableBudget}
                  noRedirect={inSheet}
                  onActionComplete={onStatusChanged}
                />
              )}
              <PrintRequestButton request={request} />
            </div>
          </div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <TitleComponent className="font-artifex text-xl font-bold tracking-tight">
                Solicitud: <span className="font-mono">{request.id}</span>
              </TitleComponent>
              <DescriptionComponent>
                Solicitado el {formattedCreatedAt || '...'}
              </DescriptionComponent>
            </div>
            <Badge variant={getStatusVariant(request.status)} className="text-sm px-3 py-1">
              {translateStatus(request.status)}
            </Badge>
          </div>
        </HeaderComponent>
        <CardContent className="grid gap-5">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-lg border bg-muted/20 p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={request.requester.avatarUrl} alt={request.requester.name} />
                  <AvatarFallback>{request.requester.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold leading-tight">{request.requester.name}</p>
                  <p className="text-xs text-muted-foreground">Gestor del Área</p>
                </div>
              </div>
              <div className="text-sm text-muted-foreground flex items-center gap-2 pt-1 border-t">
                <Building className="h-4 w-4 flex-shrink-0" />
                <span>{request.area}</span>
              </div>
            </div>

            <div className="rounded-lg border bg-muted/20 p-4 flex flex-col justify-between gap-3">
              <div className="flex items-start gap-2">
                <Package className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <p className="font-semibold leading-snug">
                  {request.offSchedule ? request.projectName : request.proyecto || 'N/A'}
                </p>
              </div>
              <div className="pt-1 border-t">
                {assignedAmount != null ? (
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs text-muted-foreground">Presupuesto Asignado</span>
                    <span className="font-bold text-base tabular-nums">
                      {formatDOP(assignedAmount)}
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {request.offSchedule ? 'Proyecto fuera de la programación anual.' : 'Proyecto sin presupuesto asignado.'}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 rounded-lg border p-4 text-sm">
            <div className="flex items-start gap-2.5">
              <DollarSign className="size-4 text-muted-foreground mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs text-muted-foreground">Monto Solicitado</div>
                <div className="font-bold text-base tabular-nums">{formatDOP(request.amount)}</div>
              </div>
            </div>
            {request.approvedAmount != null && (
              <div className="flex items-start gap-2.5">
                <CheckCircle className="size-4 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-xs text-muted-foreground">Monto Aprobado</div>
                  <div className="font-bold text-base tabular-nums text-emerald-600 dark:text-emerald-400">
                    {formatDOP(request.approvedAmount)}
                  </div>
                </div>
              </div>
            )}
            {(request.startDate || request.endDate) && (
              <div className="flex items-start gap-2.5">
                <CalendarDays className="size-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-xs text-muted-foreground">Período de Ejecución</div>
                  <div className="font-medium tabular-nums">
                    {formattedStartDate || 'N/A'} — {formattedEndDate || 'N/A'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {assignedAmount != null && availableBudget !== null && budgetUsageAfterRequest !== null && (
            <div className="rounded-lg border p-4 space-y-3 bg-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold">Impacto Presupuestario del Proyecto</span>
                <span
                  className={cn(
                    'text-xs font-semibold tabular-nums',
                    exceedsAvailable || budgetUsageAfterRequest > 100
                      ? 'text-destructive'
                      : budgetUsageAfterRequest > 80
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                  )}
                >
                  {budgetUsageAfterRequest.toFixed(1)}% comprometido tras esta solicitud
                </span>
              </div>
              <Progress
                value={Math.min(budgetUsageAfterRequest, 100)}
                indicatorClassName={progressIndicatorColor}
                className="h-2.5"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                <div>
                  <span className="text-muted-foreground block">Comprometido (otras)</span>
                  <span className="font-semibold tabular-nums">{formatDOP(committedBudget ?? 0)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Disponible actual</span>
                  <span className={cn('font-semibold tabular-nums', availableBudget < 0 && 'text-destructive')}>
                    {formatDOP(availableBudget)}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Saldo tras aprobar</span>
                  <span className={cn('font-semibold tabular-nums', exceedsAvailable && 'text-destructive')}>
                    {formatDOP(availableBudget - effectiveRequestAmount)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
          <TabsTrigger value="summary" className="py-2">Resumen Técnico</TabsTrigger>
          <TabsTrigger value="items" className="py-2">
            Partidas ({sortedItems.length})
          </TabsTrigger>
          <TabsTrigger value="milestones" className="py-2">
            Cronograma ({milestonesCount})
          </TabsTrigger>
          <TabsTrigger value="comments" className="py-2">
            Comentarios ({localComments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2 text-base">
                <FileQuestion className="size-5" /> Detalles Técnicos de la Solicitud
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <h3 className="font-semibold mb-1.5 text-sm flex items-center gap-2">
                  <FileQuestion className="size-4 text-primary" /> Justificación
                </h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                  {request.justification}
                </p>
              </div>
              {request.antecedentes && (
                <div>
                  <h3 className="font-semibold mb-1.5 text-sm flex items-center gap-2">
                    <FileQuestion className="size-4 text-primary" /> Antecedentes
                  </h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {request.antecedentes}
                  </p>
                </div>
              )}
              {request.vinculacionPPP && (
                <div>
                  <h3 className="font-semibold mb-1.5 text-sm flex items-center gap-2">
                    <Link2 className="size-4 text-primary" /> Vinculación a otros PPP
                  </h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {request.vinculacionPPP}
                  </p>
                </div>
              )}
              {request.general && (
                <div>
                  <h3 className="font-semibold mb-1.5 text-sm flex items-center gap-2">
                    <Target className="size-4 text-primary" /> Objetivo General
                  </h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {request.general}
                  </p>
                </div>
              )}
              {request.especificos && (
                <div>
                  <h3 className="font-semibold mb-1.5 text-sm flex items-center gap-2">
                    <Target className="size-4 text-primary" /> Objetivos Específicos
                  </h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {request.especificos}
                  </p>
                </div>
              )}
              {request.actividades && (
                <div>
                  <h3 className="font-semibold mb-1.5 text-sm flex items-center gap-2">
                    <Activity className="size-4 text-primary" /> Actividades
                  </h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {request.actividades}
                  </p>
                </div>
              )}
              {request.modeloIntervencion && (
                <div>
                  <h3 className="font-semibold mb-1.5 text-sm flex items-center gap-2">
                    <Wrench className="size-4 text-primary" /> Modelo de Intervención
                  </h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {request.modeloIntervencion}
                  </p>
                </div>
              )}
              {request.alcance && (
                <div>
                  <h3 className="font-semibold mb-1.5 text-sm flex items-center gap-2">
                    <Users className="size-4 text-primary" /> Alcance
                  </h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {request.alcance}
                  </p>
                </div>
              )}

              {request.supportingDocumentationUrls.length > 0 && (
                <div className="pt-2">
                  <Separator className="mb-4" />
                  <h3 className="font-semibold mb-2 text-sm">Documentos de Soporte</h3>
                  <div className="flex flex-col gap-2">
                    {request.supportingDocumentationUrls.map((url, i) => (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        key={i}
                        className="flex items-center gap-2 text-primary hover:underline text-sm w-fit"
                      >
                        <FileText className="size-4" />
                        <span>Documento {i + 1}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {(request.responsable || request.supervisor || request.areasInvolucradas) && (
            <Card>
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2 text-base">
                  <Handshake className="size-5" /> Estructura de Gobernabilidad
                </CardTitle>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-3 gap-4">
                {request.responsable && (
                  <div className="flex items-start gap-2">
                    <Building2 className="size-4 text-muted-foreground mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-sm">Responsable</div>
                      <div className="text-muted-foreground text-sm">{request.responsable}</div>
                    </div>
                  </div>
                )}
                {request.supervisor && (
                  <div className="flex items-start gap-2">
                    <Eye className="size-4 text-muted-foreground mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-sm">Supervisor</div>
                      <div className="text-muted-foreground text-sm">{request.supervisor}</div>
                    </div>
                  </div>
                )}
                {request.areasInvolucradas && (
                  <div className="flex items-start gap-2">
                    <Users className="size-4 text-muted-foreground mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-sm">Áreas Involucradas</div>
                      <div className="text-muted-foreground text-sm">{request.areasInvolucradas}</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="items" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2 text-base">
                <Hash className="size-5" /> Rubros Solicitados
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                      <TableHead><SortableHeader column="accountId" label="Auxiliar" /></TableHead>
                      <TableHead><SortableHeader column="name" label="Denominación" /></TableHead>
                      <TableHead><SortableHeader column="detail" label="Detalle" /></TableHead>
                      <TableHead className="text-center"><SortableHeader column="quantity" label="Cant." className="justify-center" /></TableHead>
                      <TableHead className="text-right"><SortableHeader column="unitPrice" label="Precio Unit." className="justify-end" /></TableHead>
                      <TableHead className="text-right"><SortableHeader column="total" label="Total" className="justify-end" /></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedItems.length > 0 ? (
                      sortedItems.map((item, index) => (
                        <TableRow key={index} className="even:bg-muted/20 hover:bg-muted/40 transition-colors">
                          <TableCell className="font-mono text-xs whitespace-nowrap">{item.accountId}</TableCell>
                          <TableCell className="font-medium">{item.name}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{item.detail}</TableCell>
                          <TableCell className="text-center tabular-nums">{item.quantity}</TableCell>
                          <TableCell className="text-right tabular-nums whitespace-nowrap">{formatDOP(item.unitPrice)}</TableCell>
                          <TableCell className="text-right font-medium tabular-nums whitespace-nowrap">{formatDOP(item.total)}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="py-10 text-center">
                          <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                            <Inbox className="h-7 w-7 opacity-40" />
                            <p className="text-sm font-medium text-foreground">No hay rubros registrados</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                  {sortedItems.length > 0 && (
                    <TableFooter>
                      <TableRow>
                        <TableCell colSpan={5} className="text-right font-semibold">
                          Total Partidas
                        </TableCell>
                        <TableCell className="text-right font-bold tabular-nums whitespace-nowrap">
                          {formatDOP(itemsTotal)}
                        </TableCell>
                      </TableRow>
                    </TableFooter>
                  )}
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="milestones" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2 text-base">
                <CalendarCheck className="size-5" /> Hitos y Cronograma
              </CardTitle>
            </CardHeader>
            <CardContent>
              {request.milestones && request.milestones.length > 0 ? (
                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 hover:bg-muted/30">
                        <TableHead>Actividad</TableHead>
                        <TableHead className="text-center">Fecha de Inicio</TableHead>
                        <TableHead className="text-center">Fecha de Finalización</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {request.milestones.map((milestone, index) => (
                        <TableRow key={index} className="even:bg-muted/20 hover:bg-muted/40 transition-colors">
                          <TableCell className="font-medium">{milestone.activity}</TableCell>
                          <TableCell className="text-center tabular-nums whitespace-nowrap">
                            {formattedMilestoneDates[index]?.[0] || '...'}
                          </TableCell>
                          <TableCell className="text-center tabular-nums whitespace-nowrap">
                            {formattedMilestoneDates[index]?.[1] || '...'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 gap-2 text-muted-foreground">
                  <CalendarCheck className="h-7 w-7 opacity-40" />
                  <p className="text-sm font-medium text-foreground">Sin hitos registrados</p>
                  <p className="text-xs">Esta solicitud no incluye un cronograma de hitos.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comments" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2 text-base">
                <MessageSquare className="size-5" /> Comentarios e Historial
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {currentUser && (
                <form onSubmit={handleSubmitComment} className="space-y-2.5 rounded-lg border bg-muted/20 p-3">
                  <Textarea
                    rows={2}
                    placeholder="Añadir una observación o nota de seguimiento sin cambiar el estado..."
                    value={commentDraft}
                    onChange={(e) => setCommentDraft(e.target.value)}
                    disabled={isCommentPending}
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={isCommentPending || !commentDraft.trim()}
                    >
                      <Send className="mr-1.5 h-3.5 w-3.5" />
                      {isCommentPending ? 'Enviando...' : 'Agregar Comentario'}
                    </Button>
                  </div>
                </form>
              )}
              {localComments.length > 0 ? (
                <ul className="space-y-3">
                  {localComments
                    .slice()
                    .reverse()
                    .map((comment, i) => (
                      <CommentItem key={`${comment.createdAt}-${i}`} comment={comment} />
                    ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 gap-2 text-muted-foreground">
                  <MessageSquare className="h-7 w-7 opacity-40" />
                  <p className="text-sm font-medium text-foreground">Aún no hay comentarios</p>
                  <p className="text-xs">Las observaciones de revisión y ajustes aparecerán aquí.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
