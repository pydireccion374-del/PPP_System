'use client';

import { useActionState } from 'react';
import { updateRequestStatusAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2, XCircle, ArrowLeftCircle } from 'lucide-react';
import React, { useState } from 'react';
import { Label } from './ui/label';
import { Input } from './ui/input';

export function UpdateStatusForm({ requestId }: { requestId: string }) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [state, formAction] = useActionState(updateRequestStatusAction.bind(null, requestId), null);
  const [status, setStatus] = useState<'Approved' | 'Rejected' | 'Requiere Modificación' | null>(null);

  return (
    <form action={formAction} className="grid gap-4">
      {status === 'Approved' && (
        <div>
          <Label htmlFor="assignedAmount">Monto Asignado (DOP)</Label>
          <Input
            id="assignedAmount"
            name="assignedAmount"
            type="number"
            placeholder="Dejar en blanco para usar el monto solicitado"
          />
        </div>
      )}
       <div>
        <label htmlFor="comment" className="sr-only">Comment</label>
        <Textarea
          id="comment"
          name="comment"
          placeholder="Añadir un comentario (requerido para rechazar o devolver)"
        />
      </div>
      <div className="flex gap-2 flex-wrap">
        <Button name="status" value="Approved" type="submit" className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground" onClick={() => setStatus('Approved')}>
          <CheckCircle2 className="mr-2" /> Aprobar
        </Button>
        <Button name="status" value="Rejected" type="submit" variant="destructive" className="flex-1" onClick={() => setStatus('Rejected')}>
          <XCircle className="mr-2" /> Rechazar
        </Button>
      </div>
      <Button name="status" value="Requiere Modificación" type="submit" variant="outline" className="w-full" onClick={() => setStatus('Requiere Modificación')}>
        <ArrowLeftCircle className="mr-2" /> Devolver para Modificación
      </Button>
    </form>
  );
}
