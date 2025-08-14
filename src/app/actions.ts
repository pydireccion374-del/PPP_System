

'use server';

import { z } from 'zod';
import { addRequest, getRequests, updateRequestStatus as updateStatus, projects, editRequest, deleteRequest as deleteDataRequest, getCurrentUser } from '@/lib/data';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { suggestInitialStatus } from '@/ai/flows/suggest-initial-status';
import { areas, areaDetails } from '@/lib/data';
import type { BudgetItem, BudgetRequest, MilestoneItem } from '@/lib/types';
import { accountingAccounts } from '@/lib/data';

const BudgetItemSchema = z.object({
  accountId: z.string().min(1, "El auxiliar es requerido."),
  name: z.string().min(1, "La denominación es requerida."),
  detail: z.string().optional(),
  quantity: z.coerce.number().min(1, "La cantidad debe ser al menos 1."),
  unitPrice: z.coerce.number().min(0, "El precio unitario debe ser 0 o mayor.").int("El precio unitario debe ser un número entero."),
  total: z.coerce.number(),
});

const MilestoneItemSchema = z.object({
    activity: z.string().min(1, "La actividad es requerida."),
    startDate: z.string().min(1, "La fecha de inicio es requerida."),
    endDate: z.string().min(1, "La fecha de finalización es requerida."),
});

const baseRequestSchema = z.object({
  area: z.custom<string>(val => areas.includes(val as any), {
    message: "Área inválida.",
  }),
  proyecto: z.string().optional(),
  projectName: z.string().optional(),
  poaProduct: z.string().optional(),
  amount: z.coerce.number().positive('El monto debe ser positivo.'),
  justification: z.string().min(1, 'La justificación es requerida.'),
  antecedentes: z.string().optional(),
  vinculacionPPP: z.string().optional(),
  objetivos: z.string().optional(),
  general: z.string().optional(),
  especificos: z.string().optional(),
  actividades: z.string().optional(),
  modeloIntervencion: z.string().optional(),
  alcance: z.string().optional(),
  responsable: z.string().optional(),
  supervisor: z.string().optional(),
  areasInvolucradas: z.string().optional(),
  supportingDocumentationUrls: z.string().optional(),
  startDate: z.string().min(1, 'La fecha de inicio es requerida.'),
  endDate: z.string().min(1, 'La fecha de finalización es requerida.'),
  items: z.string()
    .min(1, 'Se requiere al menos un rubro.')
    .refine(val => {
        try {
            const items = JSON.parse(val);
            if (!Array.isArray(items) || items.length === 0) return false;
            // Check if every item has the required fields filled
            return items.every(item => 
                item.accountId && 
                item.name && 
                item.quantity >= 1 && 
                item.unitPrice >= 0 &&
                accountingAccounts.some(acc => acc.id === item.accountId) // Check if accountId is valid
            );
        } catch {
            return false;
        }
    }, 'Se requiere al menos un rubro con todos los campos válidos.'),
  milestones: z.string().optional(), // JSON string of milestones
  offSchedule: z.boolean().optional(),
});


const createOrUpdateRequestSchema = baseRequestSchema.merge(z.object({
  requestId: z.string().optional(),
  status: z.enum(['En revisión', 'Archived']).optional(),
})).superRefine((data, ctx) => {
    if (data.offSchedule) {
        if (!data.projectName || data.projectName.trim().length === 0) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "El nombre del proyecto es requerido para solicitudes fuera de programación.",
                path: ["projectName"],
            });
        }
    } else {
        if (!data.proyecto || data.proyecto.length === 0) {
             ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "El proyecto es requerido para solicitudes dentro de la programación.",
                path: ["proyecto"],
            });
        }
    }
});

async function validateAndProcessRequest(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  
  // Handle checkbox value for offSchedule
  rawData.offSchedule = rawData.offSchedule === 'on';

  if (rawData.proyecto === '__none__' || !rawData.proyecto) {
    rawData.proyecto = undefined;
  }
   if (rawData.poaProduct === '__none__' || !rawData.poaProduct) {
    rawData.poaProduct = undefined;
  }
  
  const validatedFields = createOrUpdateRequestSchema.safeParse(rawData);
  
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  const { supportingDocumentationUrls, items: itemsJson, milestones: milestonesJson, area, proyecto, requestId, projectName, poaProduct, ...rest } = validatedFields.data;

  // Validate budget at the project level if a project is selected
  if (proyecto) {
    const selectedProject = projects.find(p => p.name === proyecto);
     if (!selectedProject || selectedProject.assignedAmount == null) {
        return {
            errors: {
                proyecto: [`El proyecto seleccionado no tiene un presupuesto asignado. No se puede crear la solicitud.`]
            }
        }
    }
    if (selectedProject && selectedProject.assignedAmount != null) {
        const allRequests = getRequests();
        const committedBudgetForProject = allRequests
            .filter(r => r.proyecto === proyecto && (r.status === 'Approved' || r.status === 'Pending' || r.status === 'En revisión') && r.id !== requestId)
            .reduce((sum, r) => sum + (r.assignedAmount ?? r.amount), 0);
        
        const availableBudget = selectedProject.assignedAmount - committedBudgetForProject;

        if (rest.amount > availableBudget) {
            return {
                errors: {
                    amount: [`El monto solicitado excede el presupuesto disponible para el proyecto (${new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(availableBudget)} disponible).`]
                }
            }
        }
    }
  }

  let items: BudgetItem[] = [];
  try {
    const parsedItems = JSON.parse(itemsJson);
    const validatedItems = z.array(BudgetItemSchema).safeParse(parsedItems);
    if (!validatedItems.success) {
        // Flatten errors for better display
        const itemErrors = validatedItems.error.errors.map((err, index) => {
            const path = err.path.join('.');
            return `Rubro #${index + 1} (${path}): ${err.message}`;
        }).join('\n');
      return {
        errors: { items: [itemErrors || "Formato de rubros inválido."] }
      };
    }
    items = validatedItems.data;
  } catch (e) {
    return {
        errors: { items: ["Formato de rubros inválido."] }
    }
  }
  
  let milestones: MilestoneItem[] = [];
    if (milestonesJson) {
        try {
            const parsedMilestones = JSON.parse(milestonesJson);
            if (parsedMilestones && parsedMilestones.length > 0) {
              const validatedMilestones = z.array(MilestoneItemSchema).safeParse(parsedMilestones);
              if (!validatedMilestones.success) {
                  const milestoneErrors = validatedMilestones.error.errors.map((err, index) => {
                      const path = err.path.join('.');
                      return `Hito #${index + 1} (${path}): ${err.message}`;
                  }).join('\n');
                  return {
                      errors: { milestones: [milestoneErrors || "Formato de hitos inválido."] }
                  };
              }
              milestones = validatedMilestones.data;
            }
        } catch (e) {
            return {
                errors: { milestones: ["Formato de hitos inválido."] }
            }
        }
    }

  // Simulación: en una app real, los archivos se subirían a un servicio de almacenamiento
  // y se guardarían sus URLs. Por ahora, solo usamos los nombres de archivo.
  const files = formData.getAll('supportingDocumentation');
  const fileNames = files.map(file => (file instanceof File ? file.name : 'invalid file'))
                         .filter(name => name !== 'invalid file' && name !== '');
  
  // Como no tenemos almacenamiento, creamos URLs falsas para mantener la estructura de datos.
  const urls = fileNames.map(name => `https://example.com/uploads/${name}`);
  
  const requestData = {
    ...rest,
    area: area as any,
    proyecto: rest.offSchedule ? undefined : proyecto,
    projectName: rest.offSchedule ? projectName : undefined,
    poaProduct: rest.offSchedule ? poaProduct : undefined,
    currency: 'DOP' as const,
    supportingDocumentationUrls: urls,
    items,
    milestones,
  };
  
  return { data: requestData, requestId };
}

export async function createRequest(prevState: any, formData: FormData) {
  const result = await validateAndProcessRequest(formData);

  if (result.errors) {
    return result;
  }

  const { data } = result;

  const newRequest = addRequest(data as any);
  
  revalidatePath('/requests');
  revalidatePath(`/requests/${newRequest.id}`);
  redirect('/requests');
}

export async function updateRequest(prevState: any, formData: FormData) {
    const result = await validateAndProcessRequest(formData);

    if (result.errors) {
        return result;
    }

    const { data, requestId } = result;

    if (!requestId) {
        return { errors: { form: ["ID de solicitud no encontrado."]}};
    }

    const updatedRequest = editRequest(requestId, data as Omit<BudgetRequest, 'id' | 'createdAt' | 'status' | 'comments' | 'requester' | 'currency'> & { status?: 'En revisión' | 'Archived' });

    if (!updatedRequest) {
      return { errors: { form: ["No se pudo actualizar la solicitud."]}};
    }
    
    revalidatePath('/requests');
    revalidatePath(`/requests/${updatedRequest.id}`);
    redirect(`/requests/${updatedRequest.id}`);
}


export async function updateRequestStatusAction(id: string, formData: FormData) {
  const currentUser = getCurrentUser();
  if (currentUser.role !== 'admin') {
      console.error("Acción no autorizada: Intento de actualizar estado sin privilegios de administrador.");
      return;
  }

  const status = formData.get('status') as 'Approved' | 'Rejected' | 'Modificación' | 'Archived' | 'En revisión';
  let comment = formData.get('comment') as string;
  const assignedAmountRaw = formData.get('assignedAmount') as string;
  const assignedAmount = assignedAmountRaw ? parseFloat(assignedAmountRaw.replace(/[^0-9.-]+/g,"")) : undefined;


  if (!status || ((status === 'Rejected' || status === 'Modificación') && !comment)) {
    console.error("Error de validación: El comentario es requerido para rechazar o devolver la solicitud.");
    return;
  }
  
  if (status === 'En revisión' && !comment) {
      comment = 'La solicitud está siendo revisada por un administrador.'
  }

  updateStatus(id, status, comment, assignedAmount);
  revalidatePath('/requests');
  revalidatePath(`/requests/${id}`);
  
  // Redirect to refresh the page and show the updated status
  redirect(`/requests/${id}`);
}

export async function deleteRequestAction(id: string) {
    const currentUser = getCurrentUser();
    if (currentUser.role !== 'admin') {
        console.error("Acción no autorizada: Intento de eliminar solicitud sin privilegios de administrador.");
        return;
    }
    deleteDataRequest(id);
    revalidatePath('/requests');
    redirect('/requests');
}


export async function getAiSuggestion(justification: string, supportingDocumentationUrls: string[]) {
    try {
        const suggestion = await suggestInitialStatus({ justification, supportingDocumentationUrls });
        return suggestion;
    } catch (error) {
        console.error("Error en la sugerencia de IA:", error);
        return { error: "No se pudo obtener la sugerencia de IA." };
    }
}

    