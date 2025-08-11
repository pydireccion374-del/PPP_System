'use client';

import { useFormState } from 'react-dom';
import { updateRequestStatusAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2, XCircle } from 'lucide-react';
import React from 'react';

export function UpdateStatusForm({ requestId }: { requestId: string }) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [state, formAction] = useFormState(updateRequestStatusAction.bind(null, requestId), null);

  return (
    <form action={formAction} className="grid gap-4">
      <div>
        <label htmlFor="comment" className="sr-only">Comment</label>
        <Textarea
          id="comment"
          name="comment"
          placeholder="Add a comment (required for rejection)"
        />
      </div>
      <div className="flex gap-2">
        <Button name="status" value="Approved" type="submit" className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground">
          <CheckCircle2 className="mr-2" /> Approve
        </Button>
        <Button name="status" value="Rejected" type="submit" variant="destructive" className="flex-1">
          <XCircle className="mr-2" /> Reject
        </Button>
      </div>
    </form>
  );
}
