'use server';

import { z } from 'zod';
import { addRequest, getRequests, updateRequestStatus as updateStatus } from '@/lib/data';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { suggestInitialStatus } from '@/ai/flows/suggest-initial-status';
import { areas, areaDetails } from '@/lib/data';
import type { BudgetItem } from '@/lib/types';

const requestSchema = z.object({
  area: z.custom<string>(val => areas.includes(val as any), {
    message: "Invalid area",
  }),
  amount: z.coerce.number().positive('Amount must be positive'),
  justification: z.string().min(10, 'Justification must be at least 10 characters'),
  supportingDocumentationUrls: z.string().optional(),
  items: z.string().min(1, 'Items are required'),
});

export async function createRequest(prevState: any, formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = requestSchema.safeParse(rawData);
  
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  const { supportingDocumentationUrls, items: itemsJson, area, ...rest } = validatedFields.data;

  // Validate budget
  const allRequests = getRequests();
  const areaBudget = areaDetails[area as keyof typeof areaDetails].budget;
  const committedBudget = allRequests
    .filter(r => r.area === area && (r.status === 'Approved' || r.status === 'Pending'))
    .reduce((sum, r) => sum + (r.assignedAmount ?? r.amount), 0);
  
  const availableBudget = areaBudget - committedBudget;

  if (rest.amount > availableBudget) {
      return {
          errors: {
              amount: [`El monto solicitado excede el presupuesto disponible para el área (${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(availableBudget)} disponible).`]
          }
      }
  }

  const urls = supportingDocumentationUrls ? supportingDocumentationUrls.split(',').map(url => url.trim()).filter(url => url) : [];
  
  let items: BudgetItem[] = [];
  try {
    items = JSON.parse(itemsJson);
    if (!Array.isArray(items) || items.length === 0) throw new Error();
  } catch (e) {
    return {
        errors: {
            items: ["Invalid items format."]
        }
    }
  }


  addRequest({
    ...rest,
    area: area as any,
    currency: 'USD',
    supportingDocumentationUrls: urls,
    items,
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
