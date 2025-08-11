// Summarize the justification and supporting documentation for a budget request.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeRequestInputSchema = z.object({
  justification: z
    .string()
    .describe('The justification for the budget request.'),
  supportingDocumentationUrls: z
    .array(z.string().url())
    .describe('URLs to supporting documentation for the budget request.'),
});
export type SummarizeRequestInput = z.infer<typeof SummarizeRequestInputSchema>;

const SummarizeRequestOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A concise summary of the budget request justification and supporting documentation.'
    ),
});
export type SummarizeRequestOutput = z.infer<typeof SummarizeRequestOutputSchema>;

export async function summarizeRequest(input: SummarizeRequestInput): Promise<SummarizeRequestOutput> {
  return summarizeRequestFlow(input);
}

const summarizeRequestPrompt = ai.definePrompt({
  name: 'summarizeRequestPrompt',
  input: {schema: SummarizeRequestInputSchema},
  output: {schema: SummarizeRequestOutputSchema},
  prompt: `Summarize the following budget request justification and supporting documentation. Be concise.

Justification: {{{justification}}}

Supporting Documentation URLs: {{#each supportingDocumentationUrls}}{{{this}}} {{/each}}`,
});

const summarizeRequestFlow = ai.defineFlow(
  {
    name: 'summarizeRequestFlow',
    inputSchema: SummarizeRequestInputSchema,
    outputSchema: SummarizeRequestOutputSchema,
  },
  async input => {
    const {output} = await summarizeRequestPrompt(input);
    return output!;
  }
);
