import { GoogleGenAI, Type } from '@google/genai';
import type { BudgetItem } from '@/lib/types';

export interface RequestAnalysisInput {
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

export interface RequestAnalysisResult {
  summary: string;
  suggestedStatus: 'pending' | 'approved' | 'rejected' | 'modificacion';
  reason: string;
  budgetCheck: string;
}

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

export async function analyzeBudgetRequest(
  input: RequestAnalysisInput
): Promise<RequestAnalysisResult> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new Error('GEMINI_API_KEY no está configurada en el servidor.');
  }

  const itemsText =
    input.items && input.items.length > 0
      ? input.items
          .map(
            (item) =>
              `- [${item.accountId || 'S/C'}] ${item.name}: ${item.detail || 'Sin detalle'} (Cant: ${item.quantity}, P.U.: RD$${item.unitPrice}, Total: RD$${item.total})`
          )
          .join('\n')
      : 'No se especificaron rubros.';

  const docsText =
    input.supportingDocumentationUrls.length > 0
      ? input.supportingDocumentationUrls.join(', ')
      : 'Sin documentos adjuntos.';

  const prompt = `Eres un analista financiero y presupuestario experto del Ministerio de Cultura de la República Dominicana.
Analiza la siguiente solicitud presupuestaria y emite una recomendación estructurada en español.

Proyecto: ${input.proyecto || input.projectName || 'No especificado'}
Área Solicitante: ${input.area || 'No especificada'}
Monto Solicitado: RD$${input.amount ?? 0}
Presupuesto Asignado al Proyecto: ${input.assignedBudget != null ? `RD$${input.assignedBudget}` : 'No aplica / No asignado'}
Presupuesto Disponible Restante: ${input.availableBudget != null ? `RD$${input.availableBudget}` : 'No aplica / Desconocido'}

Justificación:
${input.justification}

Desglose de Rubros:
${itemsText}

Documentación de Soporte:
${docsText}

Evalúa:
1. Coherencia entre la justificación, los rubros solicitados y el monto total.
2. Si el monto solicitado excede el presupuesto disponible (cuando aplique), recomienda 'rejected' o 'modificacion'.
3. Si faltan documentos o detalles clave en los rubros, recomienda 'modificacion' o 'pending'.
4. Si todo está claro, coherente y dentro del presupuesto disponible, recomienda 'approved'.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.STRING,
            description: 'Resumen ejecutivo breve de la solicitud, su propósito y rubros principales.',
          },
          suggestedStatus: {
            type: Type.STRING,
            description: "Estado sugerido: exactamente uno de 'approved', 'pending', 'modificacion', o 'rejected'.",
          },
          reason: {
            type: Type.STRING,
            description: 'Explicación clara de la recomendación financiera y técnica.',
          },
          budgetCheck: {
            type: Type.STRING,
            description: 'Evaluación breve de disponibilidad presupuestaria y coherencia de rubros.',
          },
        },
        required: ['summary', 'suggestedStatus', 'reason', 'budgetCheck'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim());
  const normalizedStatus = ['approved', 'pending', 'rejected', 'modificacion'].includes(
    String(parsed.suggestedStatus || '').toLowerCase()
  )
    ? (String(parsed.suggestedStatus).toLowerCase() as RequestAnalysisResult['suggestedStatus'])
    : 'pending';

  return {
    summary: parsed.summary || 'No se generó resumen.',
    suggestedStatus: normalizedStatus,
    reason: parsed.reason || 'Sin observación adicional.',
    budgetCheck: parsed.budgetCheck || 'Verificación completada.',
  };
}
