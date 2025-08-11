'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting an initial status (pending, approved, rejected) for a budget request
 * based on the justification and supporting documentation.
 *
 * - suggestInitialStatus - A function that handles the initial status suggestion process.
 * - SuggestInitialStatusInput - The input type for the suggestInitialStatus function.
 * - SuggestInitialStatusOutput - The return type for the suggestInitialStatus function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestInitialStatusInputSchema = z.object({
  justification: z
    .string()
    .describe('The justification for the budget request.'),
  supportingDocumentationUrls: z
    .array(z.string().url())
    .describe('An array of URLs to supporting documentation.'),
});
export type SuggestInitialStatusInput = z.infer<typeof SuggestInitialStatusInputSchema>;

const SuggestInitialStatusOutputSchema = z.object({
  summary: z.string().describe('A summary of the justification and supporting documentation.'),
  suggestedStatus: z
    .enum(['pending', 'approved', 'rejected'])
    .describe('The suggested initial status for the budget request.'),
  reason: z.string().describe('The reason for the suggested status.'),
});
export type SuggestInitialStatusOutput = z.infer<typeof SuggestInitialStatusOutputSchema>;

export async function suggestInitialStatus(
  input: SuggestInitialStatusInput
): Promise<SuggestInitialStatusOutput> {
  return suggestInitialStatusFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestInitialStatusPrompt',
  input: {schema: SuggestInitialStatusInputSchema},
  output: {schema: SuggestInitialStatusOutputSchema},
  prompt: `You are an AI assistant that helps budget approvers by suggesting an initial status for budget requests.

  Based on the provided justification and supporting documentation, you will:
  1. Summarize the justification and supporting documentation.
  2. Suggest an initial status (pending, approved, or rejected).
  3. Provide a reason for the suggested status.

  Justification: {{{justification}}}
  Supporting Documentation URLs: {{#each supportingDocumentationUrls}}{{{this}}} {{/each}}
  \n
  Format your response as a JSON object with the following keys:
  - summary: A string summarizing the justification and supporting documentation.
  - suggestedStatus: A string representing the suggested initial status (pending, approved, or rejected).
  - reason: A string explaining the reason for the suggested status.
`,
});

const suggestInitialStatusFlow = ai.defineFlow(
  {
    name: 'suggestInitialStatusFlow',
    inputSchema: SuggestInitialStatusInputSchema,
    outputSchema: SuggestInitialStatusOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
