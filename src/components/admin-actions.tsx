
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
import { Archive, ArrowLeftCircle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import type { BudgetRequest } from '@/lib/types';


const initialState = {
  error: null,
  success: false,
};

export function AdminActions({ requestId, currentStatus }: { requestId: string, currentStatus: BudgetRequest['status'] }) {
  const [deleteState, deleteFormAction] = useActionState(deleteRequestAction.bind(null, requestId), undefined);
  const [archiveState, archiveFormAction] = useActionState(updateRequestStatusAction.bind(null, requestId), initialState);
  const [returnState, returnFormAction] = useActionState(updateRequestStatusAction.bind(null, requestId), initialState);

  const { toast } = useToast();
  
  const isArchived = currentStatus === 'Archived';

  useEffect(() => {
    const handleState = (state: typeof archiveState, action: string) => {
        if (state?.error) {
            toast({
                variant: 'destructive',
                title: `Error al ${action}`,
                description: state.error,
            });
        }
        if (state?.success) {
            toast({
                title: 'Estado actualizado',
                description: `La solicitud ha sido actualizada correctamente.`,
            });
        }
    }
    handleState(archiveState, 'archivar');
    handleState(returnState, 'devolver');
  }, [archiveState, returnState, toast]);

  return (
    <div className="grid gap-2">
       <form action={returnFormAction}>
         <div className="space-y-2 mb-2">
            <Label htmlFor="return-comment">Comentario de Devolución (Requerido)</Label>
            <Textarea
                id="return-comment"
                name="comment"
                placeholder="Explique por qué devuelve la solicitud..."
                required
            />
         </div>
        <Button name="status" value="Requiere Modificación" type="submit" variant="outline" className="w-full border-orange-500 text-orange-600 hover:bg-orange-50 hover:text-orange-700">
            <ArrowLeftCircle className="mr-2" /> Devolver para Modificación
        </Button>
      </form>
       {!isArchived && (
          <form action={archiveFormAction}>
            <input type="hidden" name="comment" value="Solicitud archivada por un administrador." />
            <Button name="status" value="Archived" type="submit" variant="outline" className="w-full">
              <Archive className="mr-2" /> Archivar Solicitud
            </Button>
          </form>
       )}
      
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" className="w-full">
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
  );
}
