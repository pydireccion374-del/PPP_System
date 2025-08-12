
'use client';

import React from 'react';
import { useFormState, useFormStatus } from 'react-dom';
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
import { Archive, ArrowLeftCircle, CheckCircle2, FileSearch, Trash2, XCircle } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Input } from './ui/input';
import type { BudgetRequest } from '@/lib/types';
import { Separator } from './ui/separator';

function SubmitButton({ children }: { children: React.ReactNode }) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? 'Confirmando...' : children}
        </Button>
    )
}

function UpdateStatusForm({
    requestId,
    status,
    children,
    className
}: {
    requestId: string,
    status: BudgetRequest['status'],
    children: React.ReactNode,
    className?: string,
}) {
    const action = updateRequestStatusAction.bind(null, requestId);
    return (
        <form action={action} className={className}>
            <input type="hidden" name="status" value={status} />
            {children}
        </form>
    )
}

export function AdminActions({ requestId, currentStatus }: { requestId: string; currentStatus: BudgetRequest['status'] }) {
  const isArchived = currentStatus === 'Archived';
  const showPrimaryActions = currentStatus === 'Pending' || currentStatus === 'En revisión';
  
  if (isArchived) {
    return (
      <p className="text-sm text-muted-foreground">No hay acciones disponibles para una solicitud archivada.</p>
    );
  }

  return (
    <div className="grid gap-4">
      {showPrimaryActions && (
         <div className="grid gap-2">
             {/* Approve Action */}
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button className="flex-1 bg-green-600 hover:bg-green-700 text-white">
                        <CheckCircle2 className="mr-2" /> Aprobar
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                     <UpdateStatusForm requestId={requestId} status="Approved">
                        <AlertDialogHeader>
                            <AlertDialogTitle>Aprobar Solicitud</AlertDialogTitle>
                            <AlertDialogDescription>
                                Opcionalmente, puede ajustar el monto asignado y añadir un comentario.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="space-y-4 my-4">
                            <div className="space-y-2">
                                <Label htmlFor="assignedAmount">Monto Asignado (DOP)</Label>
                                <Input
                                    id="assignedAmount"
                                    name="assignedAmount"
                                    type="number"
                                    placeholder="Dejar en blanco para usar el monto solicitado"
                                />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="comment-approve">Comentario (Opcional)</Label>
                                <Textarea
                                    id="comment-approve"
                                    name="comment"
                                    placeholder="Añada un comentario opcional..."
                                />
                            </div>
                        </div>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <SubmitButton>Confirmar Aprobación</SubmitButton>
                        </AlertDialogFooter>
                    </UpdateStatusForm>
                </AlertDialogContent>
            </AlertDialog>
            
            {/* Reject Action */}
            <AlertDialog>
                 <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="flex-1">
                        <XCircle className="mr-2" /> Rechazar
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                     <UpdateStatusForm requestId={requestId} status="Rejected">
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
                                required
                            />
                        </div>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                             <SubmitButton>Confirmar Rechazo</SubmitButton>
                        </AlertDialogFooter>
                    </UpdateStatusForm>
                </AlertDialogContent>
            </AlertDialog>
            
            {/* Return for Modification Action */}
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="outline" className="w-full border-orange-500 text-orange-600 hover:bg-orange-50 hover:text-orange-700">
                        <ArrowLeftCircle className="mr-2" /> Devolver para Modificación
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <UpdateStatusForm requestId={requestId} status="Requiere Modificación">
                        <AlertDialogHeader>
                            <AlertDialogTitle>Devolver para Modificación</AlertDialogTitle>
                            <AlertDialogDescription>
                                La solicitud será devuelta al usuario para que realice ajustes. Proporcione un comentario claro.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="space-y-2 my-4">
                            <Label htmlFor="comment-return">Comentario (Requerido)</Label>
                            <Textarea
                                id="comment-return"
                                name="comment"
                                placeholder="Indique los cambios necesarios..."
                                required
                            />
                        </div>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <SubmitButton>Confirmar Devolución</SubmitButton>
                        </AlertDialogFooter>
                    </UpdateStatusForm>
                </AlertDialogContent>
            </AlertDialog>
       </div>
    )}
        
      <Separator className="my-2" />
        
      <div className='space-y-2'>
            <Label className="text-muted-foreground">Otras Acciones</Label>
            
            {/* Mark as In Review Action */}
            {currentStatus === 'Pending' && (
                <UpdateStatusForm requestId={requestId} status="En revisión">
                    <input type="hidden" name="comment" value="La solicitud está siendo revisada por un administrador." />
                    <SubmitButton>
                        <FileSearch className="mr-2" /> Marcar como "En revisión"
                    </SubmitButton>
                </UpdateStatusForm>
            )}

            {/* Archive Action */}
            {!isArchived && (
                 <UpdateStatusForm requestId={requestId} status="Archived" className="mt-2">
                     <input type="hidden" name="comment" value="Solicitud archivada por un administrador." />
                     <Button type="submit" variant="outline" className="w-full">
                         <Archive className="mr-2" /> Archivar
                     </Button>
                 </UpdateStatusForm>
            )}
            
            {/* Delete Action */}
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full mt-2">
                        <Trash2 className="mr-2" /> Eliminar Permanentemente
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <form action={() => deleteRequestAction(requestId)}>
                        <AlertDialogHeader>
                        <AlertDialogTitle>¿Está absolutamente seguro?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción no se puede deshacer. Esto eliminará permanentemente la solicitud
                            del sistema y no podrá ser recuperada.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel type="button">Cancelar</AlertDialogCancel>
                        <Button asChild variant="destructive">
                           <AlertDialogAction type="submit">Sí, eliminar</AlertDialogAction>
                        </Button>
                        </AlertDialogFooter>
                    </form>
                </AlertDialogContent>
            </AlertDialog>
      </div>
    </div>
  );
}
