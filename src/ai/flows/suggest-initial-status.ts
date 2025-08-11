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
    .describe('La justificación para la solicitud de presupuesto.'),
  supportingDocumentationUrls: z
    .array(z.string().url())
    .describe('Un arreglo de URLs a la documentación de soporte.'),
});
export type SuggestInitialStatusInput = z.infer<typeof SuggestInitialStatusInputSchema>;

const SuggestInitialStatusOutputSchema = z.object({
  summary: z.string().describe('Un resumen de la justificación y la documentación de soporte.'),
  suggestedStatus: z
    .enum(['pending', 'approved', 'rejected'])
    .describe('El estado inicial sugerido para la solicitud de presupuesto (pendiente, aprobado, rechazado).'),
  reason: z.string().describe('La razón para el estado sugerido.'),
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
  prompt: `Eres un asistente de IA que ayuda a los aprobadores de presupuesto sugiriendo un estado inicial para las solicitudes de presupuesto.

  Basado en la justificación y la documentación de soporte proporcionada, tú deberás:
  1. Resumir la justificación y la documentación de soporte.
  2. Sugerir un estado inicial (pendiente, aprobado, o rechazado).
  3. Proporcionar una razón para el estado sugerido.

  Justificación: {{{justification}}}
  URLs de Documentación de Soporte: {{#each supportingDocumentationUrls}}{{{this}}} {{/each}}
  \n
  Formatea tu respuesta como un objeto JSON con las siguientes claves:
  - summary: Una cadena de texto resumiendo la justificación y la documentación de soporte.
  - suggestedStatus: Una cadena de texto representando el estado inicial sugerido (pending, approved, o rejected).
  - reason: Una cadena de texto explicando la razón para el estado sugerido.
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
