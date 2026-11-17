'use server';

import { analyzeBudgetRequest } from '@/lib/gemini';

export interface SummarizeRequestInput {
  justification: string;
  supportingDocumentationUrls: string[];
}

export interface SummarizeRequestOutput {
  summary: string;
}

export async function summarizeRequest(
  input: SummarizeRequestInput
): Promise<SummarizeRequestOutput> {
  const analysis = await analyzeBudgetRequest({
    justification: input.justification,
    supportingDocumentationUrls: input.supportingDocumentationUrls,
  });
  return { summary: analysis.summary };
}
