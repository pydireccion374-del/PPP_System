
'use client';

import React, { useActionState, useEffect, useState } from 'react';
import { deleteRequestAction, updateRequestStatusAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Archive, ArrowLeftCircle, CheckCircle2, FileSearch, Trash2, XCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import type { BudgetRequest } from '@/lib/types';
import { Separator } from './ui/separator';

const initialState = {
  error: null,
  success: false,
};

type ActionStatus = Exclude<BudgetRequest['status'], 'Pending' | 'Approved' | 'Rejected' | 'Requiere Modificación'> | 'Aprobar' | 'Rechazar' | 'Devolver' | 'Eliminar';


export function AdminActions({ requestId, currentStatus }: { requestId: string, currentStatus: BudgetRequest['status'] }) {
  const [deleteState, deleteFormAction] = useActionState(deleteRequestAction.bind(null, requestId), undefined);
  const [statusUpdateState, statusUpdateFormAction, isPending] = useActionState(updateRequestStatusAction.bind(null, requestId), initialState);
  
  const [selectedAction, setSelectedAction] = useState<ActionStatus | null>(null);
  const { toast } = useToast();
  
  const isArchived = currentStatus === 'Archived';
  const showPrimaryActions = currentStatus === 'Pending' || currentStatus === 'En revisión';
  const showInReviewAction = currentStatus === 'Pending';
  const isActionable = currentStatus !== 'Archived';

  useEffect(() => {
    const handleState = (state: typeof statusUpdateState, action: string) => {
        if (state?.error) {
            toast({
                variant: 'destructive',
                title: `Error al ${action}`,
                description: state.error,
            });
            setSelectedAction(null);
        }
        if (state?.success) {
            toast({
                title: 'Estado actualizado',
                description: `La solicitud ha sido actualizada correctamente.`,
            });
            setSelectedAction(null);
        }
    }
    handleState(statusUpdateState, 'actualizar estado');
  }, [statusUpdateState, toast]);

  if (!isActionable) {
    return (
      <p className="text-sm text-muted-foreground">No hay acciones disponibles para una solicitud archivada.</p>
    )
  }
  
  const getActionDetails = (action: ActionStatus | null) => {
    switch (action) {
      case 'Aprobar': return { label: 'Aprobar', status: 'Approved' };
      case 'Rechazar': return { label: 'Rechazar', status: 'Rejected' };
      case 'Devolver': return { label: 'Devolver para Modificación', status: 'Requiere Modificación' };
      case 'En revisión': return { label: 'Marcar como "En revisión"', status: 'En revisión' };
      case 'Archived': return { label: 'Archivar', status: 'Archived' };
      case 'Eliminar': return { label: 'Eliminar', status: '' };
      default: return { label: '', status: '' };
    }
  }

  const renderActionButtons = () => {
    if (!showPrimaryActions) return null;
    return (
       <div className="grid gap-2">
            <div className="flex gap-2 flex-wrap">
                <Button onClick={() => setSelectedAction('Aprobar')} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
                    <CheckCircle2 className="mr-2" /> {getActionDetails('Aprobar').label}
                </Button>
                <Button onClick={() => setSelectedAction('Rechazar')} variant="destructive" className="flex-1">
                    <XCircle className="mr-2" /> {getActionDetails('Rechazar').label}
                </Button>
            </div>
                <Button onClick={() => setSelectedAction('Devolver')} variant="outline" className="w-full border-orange-500 text-orange-600 hover:bg-orange-50 hover:text-orange-700">
                <ArrowLeftCircle className="mr-2" /> {getActionDetails('Devolver').label}
            </Button>
       </div>
    );
  }
  
  const actionDetails = getActionDetails(selectedAction);

  return (
    <div className="grid gap-4">
      {statusUpdateState.error && (
         <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{statusUpdateState.error}</AlertDescription>
        </Alert>
      )}

      {selectedAction && selectedAction !== 'Eliminar' ? (
         <form action={statusUpdateFormAction} className="grid gap-4 p-4 border rounded-lg bg-muted/50">
            <input type="hidden" name="status" value={actionDetails.status} />
            <h4 className="font-semibold">Confirmar Acción: {actionDetails.label}</h4>
            
            {selectedAction === 'Aprobar' && (
                <div className="space-y-2">
                    <Label htmlFor="assignedAmount">Monto Asignado (DOP)</Label>
                    <Input
                        id="assignedAmount"
                        name="assignedAmount"
                        type="number"
                        placeholder="Dejar en blanco para usar el monto solicitado"
                    />
                    <Label htmlFor="comment-approve" className="!mt-4">Comentario (Opcional)</Label>
                    <Textarea
                        id="comment-approve"
                        name="comment"
                        placeholder="Añada un comentario opcional..."
                    />
                </div>
            )}

            {(selectedAction === 'Rechazar' || selectedAction === 'Devolver') && (
                <div className="space-y-2">
                    <Label htmlFor="comment">Comentario (Requerido)</Label>
                    <Textarea
                    id="comment"
                    name="comment"
                    placeholder="Añada un comentario explicando la razón..."
                    required
                    />
                </div>
            )}
            
            {selectedAction === 'En revisión' && (
                <div className="space-y-2">
                    <Label htmlFor="comment-in-review">Comentario (Requerido)</Label>
                    <Textarea
                        id="comment-in-review"
                        name="comment"
                        defaultValue="La solicitud está siendo revisada por un administrador."
                        required
                    />
                </div>
            )}
            
            {selectedAction === 'Archived' && (
                 <input type="hidden" name="comment" value="Solicitud archivada por un administrador." />
            )}


            <div className="flex gap-2">
                <Button type="submit" size="sm" className="flex-1" disabled={isPending}>{isPending ? "Confirmando..." : "Confirmar"}</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedAction(null)} className="flex-1">Cancelar</Button>
            </div>
         </form>
      ) : renderActionButtons()}

      
        
      <Separator className="my-2" />
        
      <div className='space-y-2'>
            <Label className="text-muted-foreground">Otras Acciones</Label>
            {showInReviewAction && (
                <Button onClick={() => setSelectedAction('En revisión')} variant="outline" className="w-full" disabled={isPending}>
                    <FileSearch className="mr-2" /> {isPending && getActionDetails(selectedAction).status === 'En revisión' ? 'Marcando...' : getActionDetails('En revisión').label}
                </Button>
            )}

            {!isArchived && (
                 <Button onClick={() => setSelectedAction('Archived')} variant="outline" className="w-full mt-2" disabled={isPending}>
                    <Archive className="mr-2" /> {isPending && getActionDetails(selectedAction).status === 'Archived' ? 'Archivando...' : getActionDetails('Archived').label}
                </Button>
            )}
            
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full mt-2">
                    <Trash2 className="mr-2" /> Eliminar Solicitud
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>¿Está seguro?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Esta acción no se puede deshacer. Esto eliminará permanentemente la solicitud
                        del sistema.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <form action={deleteFormAction}>
                        <AlertDialogAction type="submit">Continuar</AlertDialogAction>
                    </form>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
      </div>
    </div>
  );
}
