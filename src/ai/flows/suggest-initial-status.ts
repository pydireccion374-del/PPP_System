'use server';

import { analyzeBudgetRequest } from '@/lib/gemini';
import type { BudgetItem } from '@/lib/types';

export interface SuggestInitialStatusInput {
  proyecto?: string;
  projectName?: string;
  area?: string;
  amount?: number;
  availableBudget?: number | null;
  assignedBudget?: number | null;
  justification: string;
  items?: BudgetItem[];
  supportingDocumentationUrls: string[];
}

export interface SuggestInitialStatusOutput {
  summary: string;
  suggestedStatus: 'pending' | 'approved' | 'rejected' | 'modificacion';
  reason: string;
  budgetCheck: string;
}

export async function suggestInitialStatus(
  input: SuggestInitialStatusInput
): Promise<SuggestInitialStatusOutput> {
  return analyzeBudgetRequest(input);
}
