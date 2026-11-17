'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  deleteRequestAction,
  restoreRequestAction,
  updateRequestStatusAction,
} from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Archive,
  ArrowLeftCircle,
  CheckCircle2,
  FileSearch,
  RotateCcw,
  Trash2,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Input } from './ui/input';
import type { BudgetRequest } from '@/lib/types';
import { Separator } from './ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { useToast } from '@/hooks/use-toast';

const formatDOP = (value: number) =>
  new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(value);

interface AdminActionsProps {
  requestId: string;
  request: BudgetRequest;
  availableBudget?: number | null;
  noRedirect?: boolean;
  onActionComplete?: () => void;
}

export function AdminActions({
  requestId,
  request,
  availableBudget = null,
  noRedirect = false,
  onActionComplete,
}: AdminActionsProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [modifyOpen, setModifyOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [approvedAmountValue, setApprovedAmountValue] = useState<string>(
    String(request.approvedAmount ?? request.amount ?? '')
  );
  const [approveComment, setApproveComment] = useState('');
  const [rejectComment, setRejectComment] = useState('');
  const [modifyComment, setModifyComment] = useState('');

  const currentStatus = request.status;
  const areaName = request.area;
  const isArchived = currentStatus === 'Archived';
  const showPrimaryActions = currentStatus === 'Pending' || currentStatus === 'En revisión';

  const parsedApproved = Number(approvedAmountValue);
  const hasValidApprovedNum = approvedAmountValue !== '' && !Number.isNaN(parsedApproved);
  const amountDifference = hasValidApprovedNum ? parsedApproved - request.amount : 0;
  const exceedsAvailable =
    hasValidApprovedNum &&
    availableBudget !== null &&
    availableBudget !== undefined &&
    parsedApproved > availableBudget;

  const runStatusUpdate = (
    payload: {
      status: 'Approved' | 'Rejected' | 'Modificación' | 'Archived' | 'En revisión';
      comment?: string;
      approvedAmount?: string;
    },
    successTitle: string,
    closeDialog?: () => void
  ) => {
    const formData = new FormData();
    formData.set('status', payload.status);
    formData.set('areaName', areaName);
    if (payload.comment !== undefined) formData.set('comment', payload.comment);
    if (payload.approvedAmount !== undefined && payload.approvedAmount !== '') {
      formData.set('approvedAmount', payload.approvedAmount);
    }
    if (noRedirect) {
      formData.set('noRedirect', 'true');
    }

    startTransition(async () => {
      const result = await updateRequestStatusAction(requestId, formData);
      if (result && 'error' in result && result.error) {
        toast({
          variant: 'destructive',
          title: 'No se pudo completar la acción',
          description: result.error,
        });
        return;
      }
      closeDialog?.();
      toast({
        title: successTitle,
        description: `Solicitud ${requestId} actualizada correctamente.`,
      });
      router.refresh();
      onActionComplete?.();
    });
  };

  const handleRestore = () => {
    startTransition(async () => {
      const result = await restoreRequestAction(requestId, noRedirect);
      if (result && 'error' in result && result.error) {
        toast({
          variant: 'destructive',
          title: 'Error al restaurar',
          description: result.error,
        });
        return;
      }
      toast({
        title: 'Solicitud restaurada',
        description: `La solicitud ${requestId} volvió a revisión.`,
      });
      router.refresh();
      onActionComplete?.();
    });
  };

  const handleDelete = () => {
    const formData = new FormData();
    formData.set('areaName', areaName);
    if (noRedirect) {
      formData.set('noRedirect', 'true');
    }

    startTransition(async () => {
      const result = await deleteRequestAction(requestId, formData);
      if (result && 'error' in result && result.error) {
        toast({
          variant: 'destructive',
          title: 'Error al eliminar',
          description: result.error,
        });
        return;
      }
      setDeleteOpen(false);
      toast({
        title: 'Solicitud eliminada',
        description: `La solicitud ${requestId} fue eliminada permanentemente.`,
      });
      router.refresh();
      onActionComplete?.();
    });
  };

  if (isArchived) {
    return (
      <TooltipProvider>
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                onClick={handleRestore}
                disabled={isPending}
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                {isPending ? 'Restaurando...' : 'Restaurar'}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Restaurar a solicitudes activas (En revisión)</TooltipContent>
          </Tooltip>

          <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <Tooltip>
              <TooltipTrigger asChild>
                <AlertDialogTrigger asChild>
                  <Button type="button" variant="destructive" size="icon" disabled={isPending}>
                    <Trash2 />
                  </Button>
                </AlertDialogTrigger>
              </TooltipTrigger>
              <TooltipContent>Eliminar Permanentemente</TooltipContent>
            </Tooltip>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Está absolutamente seguro?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción no se puede deshacer. Esto eliminará permanentemente la solicitud del
                  sistema y no podrá ser recuperada.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-4">
                <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isPending}
                >
                  {isPending ? 'Eliminando...' : 'Sí, eliminar'}
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider>
      <div className="flex items-center gap-2">
        {showPrimaryActions && (
          <>
            {/* Approve Action */}
            <AlertDialog
              open={approveOpen}
              onOpenChange={(open) => {
                setApproveOpen(open);
                if (open) {
                  setApprovedAmountValue(String(request.approvedAmount ?? request.amount ?? ''));
                }
              }}
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      size="icon"
                      className="bg-green-600 hover:bg-green-700 text-white"
                      disabled={isPending}
                    >
                      <CheckCircle2 />
                    </Button>
                  </AlertDialogTrigger>
                </TooltipTrigger>
                <TooltipContent>Aprobar</TooltipContent>
              </Tooltip>
              <AlertDialogContent>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runStatusUpdate(
                      {
                        status: 'Approved',
                        approvedAmount: approvedAmountValue,
                        comment: approveComment,
                      },
                      'Solicitud aprobada',
                      () => setApproveOpen(false)
                    );
                  }}
                >
                  <AlertDialogHeader>
                    <AlertDialogTitle>Aprobar Solicitud</AlertDialogTitle>
                    <AlertDialogDescription>
                      El monto viene precargado con lo solicitado ({formatDOP(request.amount)}).
                      Ajuste el monto o añada un comentario si aplica.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="space-y-4 my-4">
                    <div className="space-y-2">
                      <Label htmlFor="approvedAmount">Monto Aprobado (DOP)</Label>
                      <Input
                        id="approvedAmount"
                        name="approvedAmount"
                        type="number"
                        step="0.01"
                        min={0}
                        value={approvedAmountValue}
                        onChange={(e) => setApprovedAmountValue(e.target.value)}
                      />
                      {hasValidApprovedNum && amountDifference !== 0 && (
                        <p
                          className={`text-xs font-medium tabular-nums ${
                            amountDifference < 0 ? 'text-amber-600' : 'text-emerald-600'
                          }`}
                        >
                          Diferencia vs. solicitado:{' '}
                          {amountDifference > 0 ? '+' : ''}
                          {formatDOP(amountDifference)}
                        </p>
                      )}
                      {exceedsAvailable && availableBudget !== null && (
                        <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive">
                          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                          <span>
                            El monto supera el disponible actual del proyecto (
                            {formatDOP(availableBudget)}).
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="comment-approve">Comentario (Opcional)</Label>
                      <Textarea
                        id="comment-approve"
                        name="comment"
                        placeholder="Añada un comentario opcional..."
                        value={approveComment}
                        onChange={(e) => setApproveComment(e.target.value)}
                      />
                    </div>
                  </div>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
                    <Button type="submit" disabled={isPending}>
                      {isPending ? 'Confirmando...' : 'Confirmar Aprobación'}
                    </Button>
                  </AlertDialogFooter>
                </form>
              </AlertDialogContent>
            </AlertDialog>

            {/* Reject Action */}
            <AlertDialog open={rejectOpen} onOpenChange={setRejectOpen}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <AlertDialogTrigger asChild>
                    <Button type="button" size="icon" variant="destructive" disabled={isPending}>
                      <XCircle />
                    </Button>
                  </AlertDialogTrigger>
                </TooltipTrigger>
                <TooltipContent>Rechazar</TooltipContent>
              </Tooltip>
              <AlertDialogContent>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runStatusUpdate(
                      { status: 'Rejected', comment: rejectComment },
                      'Solicitud rechazada',
                      () => setRejectOpen(false)
                    );
                  }}
                >
                  <AlertDialogHeader>
                    <AlertDialogTitle>Rechazar Solicitud</AlertDialogTitle>
                    <AlertDialogDescription>
                      Debe proporcionar un comentario explicando la razón del rechazo.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="space-y-2 my-4">
                    <Label htmlFor="comment-reject">Comentario (Requerido)</Label>
                    <Textarea
                      id="comment-reject"
                      name="comment"
                      placeholder="Explique por qué se rechaza esta solicitud..."
                      value={rejectComment}
                      onChange={(e) => setRejectComment(e.target.value)}
                      required
                    />
                  </div>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
                    <Button type="submit" variant="destructive" disabled={isPending}>
                      {isPending ? 'Confirmando...' : 'Confirmar Rechazo'}
                    </Button>
                  </AlertDialogFooter>
                </form>
              </AlertDialogContent>
            </AlertDialog>

            {/* Return for Modification Action */}
            <AlertDialog open={modifyOpen} onOpenChange={setModifyOpen}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="border-orange-500 text-orange-600 hover:bg-orange-50 hover:text-orange-700"
                      disabled={isPending}
                    >
                      <ArrowLeftCircle />
                    </Button>
                  </AlertDialogTrigger>
                </TooltipTrigger>
                <TooltipContent>Devolver para Modificación</TooltipContent>
              </Tooltip>
              <AlertDialogContent>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runStatusUpdate(
                      { status: 'Modificación', comment: modifyComment },
                      'Devuelta para modificación',
                      () => setModifyOpen(false)
                    );
                  }}
                >
                  <AlertDialogHeader>
                    <AlertDialogTitle>Devolver para Modificación</AlertDialogTitle>
                    <AlertDialogDescription>
                      La solicitud será devuelta al usuario para que realice los ajustes. Proporcione
                      un comentario claro.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="space-y-2 my-4">
                    <Label htmlFor="comment-return">Comentario (Requerido)</Label>
                    <Textarea
                      id="comment-return"
                      name="comment"
                      placeholder="Indique los cambios necesarios..."
                      value={modifyComment}
                      onChange={(e) => setModifyComment(e.target.value)}
                      required
                    />
                  </div>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
                    <Button type="submit" disabled={isPending}>
                      {isPending ? 'Confirmando...' : 'Confirmar Devolución'}
                    </Button>
                  </AlertDialogFooter>
                </form>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}

        <Separator orientation="vertical" className="h-6" />

        {/* Mark as In Review Action */}
        {currentStatus === 'Pending' && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={isPending}
                onClick={() =>
                  runStatusUpdate(
                    {
                      status: 'En revisión',
                      comment: 'La solicitud está siendo revisada por un administrador.',
                    },
                    'Marcada En revisión'
                  )
                }
              >
                <FileSearch />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Marcar como &quot;En revisión&quot;</TooltipContent>
          </Tooltip>
        )}

        {/* Archive Action */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={isPending}
              onClick={() =>
                runStatusUpdate(
                  {
                    status: 'Archived',
                    comment: 'Solicitud archivada por un administrador.',
                  },
                  'Solicitud archivada'
                )
              }
            >
              <Archive />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Archivar</TooltipContent>
        </Tooltip>

        {/* Delete Action */}
        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="destructive" size="icon" disabled={isPending}>
                  <Trash2 />
                </Button>
              </AlertDialogTrigger>
            </TooltipTrigger>
            <TooltipContent>Eliminar Permanentemente</TooltipContent>
          </Tooltip>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Está absolutamente seguro?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción no se puede deshacer. Esto eliminará permanentemente la solicitud del
                sistema y no podrá ser recuperada.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="mt-4">
              <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={isPending}
              >
                {isPending ? 'Eliminando...' : 'Sí, eliminar'}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}

