
'use client';

import React, { useEffect, useState, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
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

type ActionStatus = 'Aprobar' | 'Rechazar' | 'Devolver' | 'En revisión' | 'Archivar' | 'Eliminar';

function SubmitButton({ action }: { action: ActionStatus | null }) {
    const { pending } = useFormStatus();
    
    const getActionLabel = (action: ActionStatus | null) => {
        switch (action) {
            case 'Aprobar': return pending ? 'Aprobando...' : 'Confirmar Aprobación';
            case 'Rechazar': return pending ? 'Rechazando...' : 'Confirmar Rechazo';
            case 'Devolver': return pending ? 'Devolviendo...' : 'Confirmar Devolución';
            case 'En revisión': return pending ? 'Marcando...' : 'Marcar como En revisión';
            case 'Archivar': return pending ? 'Archivando...' : 'Confirmar Archivo';
            default: return pending ? 'Confirmando...' : 'Confirmar';
        }
    }
    return (
        <Button type="submit" size="sm" className="flex-1" disabled={pending}>
            {getActionLabel(action)}
        </Button>
    )
}


export function AdminActions({ requestId, currentStatus }: { requestId: string; currentStatus: BudgetRequest['status'] }) {
  const [deleteState, deleteFormAction] = useActionState(deleteRequestAction.bind(null, requestId), undefined);
  const [updateState, updateFormAction] = useActionState(updateRequestStatusAction.bind(null, requestId), undefined);
  
  const [selectedAction, setSelectedAction] = useState<ActionStatus | null>(null);
  const { toast } = useToast();
  
  const isArchived = currentStatus === 'Archived';
  const showPrimaryActions = currentStatus === 'Pending' || currentStatus === 'En revisión';
  const showInReviewAction = currentStatus === 'Pending';
  const isActionable = currentStatus !== 'Archived';

  useEffect(() => {
      if(selectedAction) {
        // Reset form state if a new action is selected
      }
  }, [selectedAction])

  if (!isActionable) {
    return (
      <p className="text-sm text-muted-foreground">No hay acciones disponibles para una solicitud archivada.</p>
    );
  }
  
  const getActionDetails = (action: ActionStatus | null): { label: string; status?: BudgetRequest['status'] } => {
    switch (action) {
      case 'Aprobar': return { label: 'Aprobar', status: 'Approved' };
      case 'Rechazar': return { label: 'Rechazar', status: 'Rejected' };
      case 'Devolver': return { label: 'Devolver para Modificación', status: 'Requiere Modificación' };
      case 'En revisión': return { label: 'Marcar como "En revisión"', status: 'En revisión' };
      case 'Archivar': return { label: 'Archivar', status: 'Archived' };
      case 'Eliminar': return { label: 'Eliminar' };
      default: return { label: '' };
    }
  };
  
  const actionDetails = getActionDetails(selectedAction);

  const renderActionForm = () => {
    if (!selectedAction || selectedAction === 'Eliminar') return null;

    return (
      <form action={updateFormAction} className="grid gap-4 p-4 border rounded-lg bg-muted/50">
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
        
        {selectedAction === 'Archivar' && (
             <input type="hidden" name="comment" value="Solicitud archivada por un administrador." />
        )}

        <div className="flex gap-2">
            <SubmitButton action={selectedAction} />
            <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedAction(null)} className="flex-1">Cancelar</Button>
        </div>
      </form>
    )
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
  };

  return (
    <div className="grid gap-4">
      {selectedAction ? renderActionForm() : renderActionButtons()}
        
      <Separator className="my-2" />
        
      <div className='space-y-2'>
            <Label className="text-muted-foreground">Otras Acciones</Label>
            {showInReviewAction && (
                <Button onClick={() => setSelectedAction('En revisión')} variant="outline" className="w-full">
                    <FileSearch className="mr-2" /> {getActionDetails('En revisión').label}
                </Button>
            )}

            {!isArchived && (
                 <Button onClick={() => setSelectedAction('Archivar')} variant="outline" className="w-full mt-2">
                    <Archive className="mr-2" /> {getActionDetails('Archivar').label}
                </Button>
            )}
            
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full mt-2">
                    <Trash2 className="mr-2" /> {getActionDetails('Eliminar').label}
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
