'use client';

import { useActionState, useEffect } from 'react';
import { updateRequestStatusAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2, XCircle, ArrowLeftCircle, AlertTriangle } from 'lucide-react';
import React, { useState } from 'react';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { useToast } from '@/hooks/use-toast';

const initialState = {
  error: null,
  success: false,
};

export function UpdateStatusForm({ requestId }: { requestId: string }) {
  const [state, formAction] = useActionState(updateRequestStatusAction.bind(null, requestId), initialState);
  const [status, setStatus] = useState<'Approved' | 'Rejected' | 'Requiere Modificación' | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Error al actualizar',
        description: state.error,
      });
    }
    if (state.success) {
      toast({
        title: 'Estado actualizado',
        description: 'La solicitud ha sido actualizada correctamente.',
      });
      // Reset status after successful submission
      setStatus(null);
    }
  }, [state, toast]);

  return (
    <form action={formAction} className="grid gap-4">
      
      {state.error && (
         <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {status === 'Approved' && (
        <div className="space-y-2">
          <Label htmlFor="assignedAmount">Monto Asignado (DOP)</Label>
          <Input
            id="assignedAmount"
            name="assignedAmount"
            type="number"
            placeholder="Dejar en blanco para usar el monto solicitado"
          />
        </div>
      )}

      {(status === 'Rejected' || status === 'Requiere Modificación') && (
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
      
      {status === 'Approved' && (
         <div className="space-y-2">
          <Label htmlFor="comment-approve">Comentario (Opcional)</Label>
          <Textarea
            id="comment-approve"
            name="comment"
            placeholder="Añada un comentario opcional..."
          />
        </div>
      )}

       <div className="flex gap-2 flex-wrap">
        <Button name="status" value="Approved" type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white" onClick={() => setStatus('Approved')}>
          <CheckCircle2 className="mr-2" /> Aprobar
        </Button>
        <Button name="status" value="Rejected" type="submit" variant="destructive" className="flex-1" onClick={() => setStatus('Rejected')}>
          <XCircle className="mr-2" /> Rechazar
        </Button>
      </div>
      <Button name="status" value="Requiere Modificación" type="submit" variant="outline" className="w-full border-orange-500 text-orange-600 hover:bg-orange-50 hover:text-orange-700" onClick={() => setStatus('Requiere Modificación')}>
        <ArrowLeftCircle className="mr-2" /> Devolver para Modificación
      </Button>
    </form>
  );
}
