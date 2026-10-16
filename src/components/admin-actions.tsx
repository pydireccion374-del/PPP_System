
'use client';

import React from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { deleteRequestAction, updateRequestStatusAction } from '@/app/actions';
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
import { Archive, ArrowLeftCircle, CheckCircle2, FileSearch, Trash2, XCircle } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Input } from './ui/input';
import type { BudgetRequest } from '@/lib/types';
import { Separator } from './ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

function ActionSubmitButton({ children, variant, pendingText, ...props }: { children: React.ReactNode, variant?: "default" | "destructive" | "outline", pendingText: string } & React.ComponentProps<typeof Button>) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" variant={variant} disabled={pending} aria-disabled={pending} {...props}>
            {pending ? pendingText : children}
        </Button>
    )
}

function DeleteForm({ requestId, areaName }: { requestId: string, areaName?: string }) {
    const [state, formAction] = useFormState(deleteRequestAction.bind(null, requestId) as any, null);
    return (
        <form action={formAction}>
            <input type="hidden" name="areaName" value={areaName} />
            <AlertDialogHeader>
                <AlertDialogTitle>¿Está absolutamente seguro?</AlertDialogTitle>
                <AlertDialogDescription>
                    Esta acción no se puede deshacer. Esto eliminará permanentemente la solicitud
                    del sistema y no podrá ser recuperada.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="mt-4">
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <ActionSubmitButton variant="destructive" pendingText='Eliminando...'>Sí, eliminar</ActionSubmitButton>
            </AlertDialogFooter>
        </form>
    );
}


export function AdminActions({ requestId, request }: { requestId: string; request: BudgetRequest }) {
  const currentStatus = request.status;
  const areaName = request.area;
  const isArchived = currentStatus === 'Archived';
  const showPrimaryActions = currentStatus === 'Pending' || currentStatus === 'En revisión';
  
  if (isArchived) {
    return null;
  }

  return (
    <TooltipProvider>
    <div className="flex items-center gap-2">
      {showPrimaryActions && (
         <>
            {/* Approve Action */}
            <AlertDialog>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <AlertDialogTrigger asChild>
                            <Button size="icon" className="bg-green-600 hover:bg-green-700 text-white">
                                <CheckCircle2 />
                            </Button>
                        </AlertDialogTrigger>
                    </TooltipTrigger>
                    <TooltipContent>Aprobar</TooltipContent>
                </Tooltip>
                <AlertDialogContent>
                    <form action={updateRequestStatusAction.bind(null, requestId)}>
                        <input type="hidden" name="status" value="Approved" />
                        <input type="hidden" name="areaName" value={areaName} />
                        <AlertDialogHeader>
                            <AlertDialogTitle>Aprobar Solicitud</AlertDialogTitle>
                            <AlertDialogDescription>
                                Opcionalmente, puede ajustar el monto aprobado y añadir un comentario.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="space-y-4 my-4">
                            <div className="space-y-2">
                                <Label htmlFor="approvedAmount">Monto Aprobado (DOP)</Label>
                                <Input
                                    id="approvedAmount"
                                    name="approvedAmount"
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
                            <ActionSubmitButton pendingText='Confirmando...'>Confirmar Aprobación</ActionSubmitButton>
                        </AlertDialogFooter>
                    </form>
                </AlertDialogContent>
            </AlertDialog>
            
            {/* Reject Action */}
            <AlertDialog>
                 <Tooltip>
                    <TooltipTrigger asChild>
                        <AlertDialogTrigger asChild>
                            <Button size="icon" variant="destructive">
                                <XCircle />
                            </Button>
                        </AlertDialogTrigger>
                    </TooltipTrigger>
                    <TooltipContent>Rechazar</TooltipContent>
                </Tooltip>
                <AlertDialogContent>
                    <form action={updateRequestStatusAction.bind(null, requestId)}>
                        <input type="hidden" name="status" value="Rejected" />
                        <input type="hidden" name="areaName" value={areaName} />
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
                             <ActionSubmitButton variant="destructive" pendingText='Confirmando...'>Confirmar Rechazo</ActionSubmitButton>
                        </AlertDialogFooter>
                    </form>
                </AlertDialogContent>
            </AlertDialog>
            
            {/* Return for Modification Action */}
             <AlertDialog>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <AlertDialogTrigger asChild>
                            <Button size="icon" variant="outline" className="border-orange-500 text-orange-600 hover:bg-orange-50 hover:text-orange-700">
                                <ArrowLeftCircle />
                            </Button>
                        </AlertDialogTrigger>
                    </TooltipTrigger>
                    <TooltipContent>Devolver para Modificación</TooltipContent>
                </Tooltip>
                <AlertDialogContent>
                    <form action={updateRequestStatusAction.bind(null, requestId)}>
                         <input type="hidden" name="status" value="Modificación" />
                         <input type="hidden" name="areaName" value={areaName} />
                        <AlertDialogHeader>
                            <AlertDialogTitle>Devolver para Modificación</AlertDialogTitle>
                            <AlertDialogDescription>
                                La solicitud será devuelta al usuario para que realice los ajustes. Proporcione un comentario claro.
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
                            <ActionSubmitButton pendingText='Confirmando...'>Confirmar Devolución</ActionSubmitButton>
                        </AlertDialogFooter>
                    </form>
                </AlertDialogContent>
            </AlertDialog>
       </>
    )}
        
      <Separator orientation="vertical" className="h-6" />
        
        {/* Mark as In Review Action */}
        {currentStatus === 'Pending' && (
            <form action={updateRequestStatusAction.bind(null, requestId)}>
                <input type="hidden" name="status" value="En revisión" />
                <input type="hidden" name="comment" value="La solicitud está siendo revisada por un administrador." />
                <input type="hidden" name="areaName" value={areaName} />
                 <Tooltip>
                    <TooltipTrigger asChild>
                        <ActionSubmitButton variant="outline" size="icon" pendingText='...'>
                            <FileSearch />
                        </ActionSubmitButton>
                    </TooltipTrigger>
                    <TooltipContent>Marcar como &quot;En revisión&quot;</TooltipContent>
                </Tooltip>
            </form>
        )}

        {/* Archive Action */}
        {!isArchived && (
             <form action={updateRequestStatusAction.bind(null, requestId)} className="mt-0">
                <input type="hidden" name="status" value="Archived" />
                <input type="hidden" name="comment" value="Solicitud archivada por un administrador." />
                <input type="hidden" name="areaName" value={areaName} />
                 <Tooltip>
                    <TooltipTrigger asChild>
                         <ActionSubmitButton variant="outline" size="icon" pendingText='...'>
                            <Archive />
                        </ActionSubmitButton>
                     </TooltipTrigger>
                    <TooltipContent>Archivar</TooltipContent>
                </Tooltip>
             </form>
        )}
        
        {/* Delete Action */}
         <AlertDialog>
            <Tooltip>
                <TooltipTrigger asChild>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="icon">
                            <Trash2 />
                        </Button>
                    </AlertDialogTrigger>
                </TooltipTrigger>
                <TooltipContent>Eliminar Permanentemente</TooltipContent>
            </Tooltip>
            <AlertDialogContent>
                <DeleteForm requestId={requestId} areaName={areaName} />
            </AlertDialogContent>
        </AlertDialog>
    </div>
    </TooltipProvider>
  );
}
