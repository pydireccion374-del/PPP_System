'use server';

import { z } from 'zod';
import { addRequest, updateRequestStatus as updateStatus } from '@/lib/data';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { suggestInitialStatus } from '@/ai/flows/suggest-initial-status';
import { areas } from '@/lib/data';

const requestSchema = z.object({
  area: z.custom<string>(val => areas.includes(val as any), {
    message: "Invalid area",
  }),
  amount: z.coerce.number().positive('Amount must be positive'),
  justification: z.string().min(10, 'Justification must be at least 10 characters'),
  supportingDocumentationUrls: z.string().optional(),
});

export async function createRequest(prevState: any, formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = requestSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  const { supportingDocumentationUrls, ...rest } = validatedFields.data;
  const urls = supportingDocumentationUrls ? supportingDocumentationUrls.split(',').map(url => url.trim()).filter(url => url) : [];

  addRequest({
    ...rest,
    area: rest.area as any,
    currency: 'USD',
    supportingDocumentationUrls: urls,
  });

  revalidatePath('/requests');
  redirect('/requests');
}

export async function updateRequestStatusAction(id: string, prevState: any, formData: FormData) {
  const status = formData.get('status') as 'Approved' | 'Rejected';
  const comment = formData.get('comment') as string;
  const assignedAmountRaw = formData.get('assignedAmount') as string;
  const assignedAmount = assignedAmountRaw ? parseFloat(assignedAmountRaw) : undefined;


  if (!status || (status === 'Rejected' && !comment)) {
    return { error: 'Comment is required for rejection.' };
  }

  updateStatus(id, status, comment, assignedAmount);
  revalidatePath('/requests');
  revalidatePath(`/requests/${id}`);
  
  return { success: true };
}


export async function getAiSuggestion(justification: string, supportingDocumentationUrls: string[]) {
    try {
        const suggestion = await suggestInitialStatus({ justification, supportingDocumentationUrls });
        return suggestion;
    } catch (error) {
        console.error("AI suggestion failed:", error);
        return { error: "Failed to get AI suggestion." };
    }
}
