import { NextRequest, NextResponse } from 'next/server';
import { analyzeBudgetRequest } from '@/lib/gemini';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const analyzeRequestSchema = z.object({
  proyecto: z.string().optional(),
  projectName: z.string().optional(),
  area: z.string().optional(),
  amount: z.number().optional(),
  availableBudget: z.number().nullable().optional(),
  assignedBudget: z.number().nullable().optional(),
  justification: z.string().min(1, 'La justificación es requerida para el análisis.'),
  items: z
    .array(
      z.object({
        accountId: z.string().optional(),
        name: z.string(),
        detail: z.string().optional(),
        quantity: z.number(),
        unitPrice: z.number(),
        total: z.number(),
      })
    )
    .optional(),
  supportingDocumentationUrls: z.array(z.string()).default([]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = analyzeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Datos de solicitud inválidos para el análisis de IA.' },
        { status: 400 }
      );
    }

    const result = await analyzeBudgetRequest(parsed.data);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in POST /api/gemini/analyze-request:', error);
    const message =
      error instanceof Error && error.message.includes('GEMINI_API_KEY')
        ? 'La clave GEMINI_API_KEY no está configurada en el servidor.'
        : 'No se pudo completar el análisis con IA.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
