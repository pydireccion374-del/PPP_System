'use server';

import { z } from 'zod';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  addRequest,
  addRequestComment,
  getRequests,
  getRequestById,
  updateRequestStatus as updateStatus,
  getProjects,
  editRequest,
  deleteRequest as deleteDataRequest,
  getCurrentUser,
  updateProject as updateProjectData,
  updateSubProduct as updateSubProductData,
  createProjectInDb,
  createSubProduct,
  deleteSubProduct,
} from '@/lib/data';
import { storage, hasRealFirebaseConfig } from '@/lib/firebase';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { analyzeBudgetRequest } from '@/lib/gemini';
import type { Area, BudgetItem, MilestoneItem, User, SubProduct } from '@/lib/types';
import { areas as allAreasData } from '../../scripts/seed-data';
import { users as allUsersData } from '@/lib/user-data';
import htmlToDocx from 'html-to-docx';

const UPLOAD_DIR = '/tmp/sistempre-uploads';

const BudgetItemSchema = z.object({
  accountId: z.string().optional(),
  name: z.string().min(1, 'La denominación es requerida.'),
  detail: z.string().optional(),
  quantity: z.coerce.number().min(1, 'La cantidad debe ser al menos 1.'),
  unitPrice: z.coerce.number().min(0, 'El precio unitario debe ser 0 o mayor.'),
  total: z.coerce.number(),
});

const MilestoneItemSchema = z.object({
  activity: z.string().min(1, 'La actividad es requerida.'),
  startDate: z.string().min(1, 'La fecha de inicio es requerida.'),
  endDate: z.string().min(1, 'La fecha de finalización es requerida.'),
});

const standardRequestSchema = z.object({
  area: z.string().min(1, 'El área es requerida.'),
  proyecto: z.string().min(1, 'El proyecto es requerido para solicitudes dentro de la programación.'),
  amount: z.coerce.number().positive('El monto debe ser positivo.'),
  justification: z.string().min(1, 'La justificación es requerida.'),
  supportingDocumentationUrls: z.string().optional(),
  retainedDocumentationUrls: z.string().optional(),
  startDate: z.string().min(1, 'La fecha de inicio es requerida.'),
  endDate: z.string().min(1, 'La fecha de finalización es requerida.'),
  items: z
    .string()
    .min(1, 'Se requiere al menos un rubro.')
    .refine((val) => {
      try {
        const parsedItems = JSON.parse(val);
        return z.array(BudgetItemSchema).safeParse(parsedItems).success;
      } catch {
        return false;
      }
    }, 'Se requiere al menos un rubro con todos los campos válidos.'),
});

const offScheduleRequestSchema = z.object({
  area: z.string().min(1, 'El área es requerida.'),
  projectName: z
    .string()
    .min(1, 'El nombre del proyecto es requerido para solicitudes fuera de programación.'),
  poaProduct: z.string().optional(),
  amount: z.coerce.number().positive('El monto debe ser positivo.'),
  antecedentes: z.string().optional(),
  vinculacionPPP: z.string().optional(),
  general: z.string().optional(),
  especificos: z.string().optional(),
  actividades: z.string().optional(),
  modeloIntervencion: z.string().optional(),
  alcance: z.string().optional(),
  responsable: z.string().optional(),
  supervisor: z.string().optional(),
  areasInvolucradas: z.string().optional(),
  supportingDocumentationUrls: z.string().optional(),
  retainedDocumentationUrls: z.string().optional(),
  startDate: z.string().min(1, 'La fecha de inicio es requerida.'),
  endDate: z.string().min(1, 'La fecha de finalización es requerida.'),
  items: z
    .string()
    .min(1, 'Se requiere al menos un rubro.')
    .refine((val) => {
      try {
        const parsedItems = JSON.parse(val);
        return z.array(BudgetItemSchema).safeParse(parsedItems).success;
      } catch {
        return false;
      }
    }, 'Se requiere al menos un rubro con todos los campos válidos.'),
  milestones: z.string().optional(),
});

const updateRequestSchema = standardRequestSchema.merge(
  z.object({
    requestId: z.string().min(1),
    status: z.enum(['En revisión', 'Archived']).optional(),
  })
);

const updateOffScheduleRequestSchema = offScheduleRequestSchema.merge(
  z.object({
    requestId: z.string().min(1),
    status: z.enum(['En revisión', 'Archived']).optional(),
  })
);

const updateProjectSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'El nombre del proyecto es requerido.'),
  area: z.string().min(1, 'El área es requerida.'),
  year: z.coerce.number().optional(),
  strategicAxis: z.string().optional(),
  strategicObjective: z.string().optional(),
  igpProduct: z.string().optional(),
  budgetProgram: z.string().optional(),
  subProducts: z.string().optional(),
  subProductsToDelete: z.string().optional(),
});

const SubProductSchema = z.object({
  name: z.string().min(1, 'La descripción del sub-producto es requerida.'),
  unitOfMeasure: z.string().optional(),
  annualGoal: z.coerce.number().optional(),
  budgetItems: z.array(BudgetItemSchema).optional(),
});

const createProjectSchema = z.object({
  name: z.string().min(1, 'El nombre del proyecto es requerido.'),
  area: z.string().min(1, 'El área es requerida.'),
  year: z.coerce.number({ invalid_type_error: 'El año es requerido.' }),
  strategicAxis: z.string().optional(),
  strategicObjective: z.string().optional(),
  igpProduct: z.string().optional(),
  budgetProgram: z.string().optional(),
  subProducts: z.string().optional(),
});

async function processFiles(formData: FormData): Promise<string[]> {
  const rawFiles = formData.getAll('supportingDocumentation');
  const validFiles = rawFiles.filter(
    (entry): entry is File => entry instanceof File && entry.size > 0 && Boolean(entry.name)
  );

  if (validFiles.length === 0) {
    return [];
  }

  const uploadedUrls: string[] = [];

  for (const file of validFiles) {
    const baseName = path.basename(file.name).replace(/[^a-zA-Z0-9._-]/g, '_') || 'documento';
    const storedName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${baseName}`;
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    if (hasRealFirebaseConfig && storage) {
      try {
        const storageRef = ref(storage, `requests/${storedName}`);
        await uploadBytes(storageRef, bytes, {
          contentType: file.type || 'application/octet-stream',
        });
        const downloadUrl = await getDownloadURL(storageRef);
        uploadedUrls.push(downloadUrl);
        continue;
      } catch (err) {
        console.warn('Firebase Storage upload failed, falling back to local storage:', err);
      }
    }

    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(UPLOAD_DIR, storedName), Buffer.from(bytes));
    uploadedUrls.push(`/api/uploads/${encodeURIComponent(storedName)}`);
  }

  return uploadedUrls;
}

async function resolveRetainedUrls(formData: FormData, requestId: string): Promise<string[]> {
  const retainedRaw = formData.get('retainedDocumentationUrls');
  if (typeof retainedRaw === 'string' && retainedRaw.trim() !== '') {
    try {
      const parsed = JSON.parse(retainedRaw);
      if (Array.isArray(parsed)) {
        return parsed.filter((u): u is string => typeof u === 'string' && u.length > 0);
      }
    } catch {
      // Fallback to existing record below
    }
  }
  const existing = await getRequestById(requestId);
  return existing?.supportingDocumentationUrls || [];
}

async function getManagerForArea(areaName: string): Promise<User | null> {
  if (!areaName) return null;

  const selectedArea = allAreasData.find((a) => a.name === areaName);

  if (selectedArea) {
    const manager = allUsersData.find((u) => u.email === selectedArea.managerEmail);
    return manager || null;
  }

  return null;
}

export async function createRequest(prevState: any, formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = standardRequestSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const { items: itemsJson, proyecto, area, ...rest } = validatedFields.data;

  const requester = await getManagerForArea(area);
  if (!requester) {
    return { errors: { form: ['No se pudo encontrar un gestor para el área seleccionada.'] } };
  }

  const projects = await getProjects();
  const selectedProject = projects.find((p) => p.name === proyecto);
  if (!selectedProject || selectedProject.assignedAmount == null) {
    return {
      errors: {
        proyecto: [
          `El proyecto seleccionado no tiene un presupuesto asignado. No se puede crear la solicitud.`,
        ],
      },
    };
  }

  const allRequests = await getRequests();
  const committedBudgetForProject = allRequests
    .filter(
      (r) =>
        r.proyecto === proyecto &&
        (r.status === 'Approved' || r.status === 'Pending' || r.status === 'En revisión')
    )
    .reduce((sum, r) => sum + (r.approvedAmount ?? r.amount), 0);

  const availableBudget = selectedProject.assignedAmount - committedBudgetForProject;

  if (rest.amount > availableBudget) {
    return {
      errors: {
        amount: [
          `El monto solicitado excede el presupuesto disponible para el proyecto (${new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(availableBudget)} disponible).`,
        ],
      },
    };
  }

  const items = JSON.parse(itemsJson) as BudgetItem[];
  const urls = await processFiles(formData);

  await addRequest(
    {
      ...rest,
      area: area as Area,
      proyecto,
      offSchedule: false,
      currency: 'DOP',
      supportingDocumentationUrls: urls,
      items: items.map((item) => ({
        ...item,
        accountId: item.accountId || '',
        detail: item.detail || '',
      })),
    },
    requester
  );

  revalidatePath('/requests');
  redirect('/requests');
}

export async function createOffScheduleRequest(prevState: any, formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = offScheduleRequestSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const { items: itemsJson, milestones: milestonesJson, area, ...rest } = validatedFields.data;

  const requester = await getManagerForArea(area);
  if (!requester) {
    return { errors: { form: ['No se pudo encontrar un gestor para el área seleccionada.'] } };
  }

  const fullJustification = `Antecedentes: ${rest.antecedentes || 'N/A'}\nVinculación a otros PPP: ${rest.vinculacionPPP || 'N/A'}`;

  let items: BudgetItem[] = [];
  try {
    const parsedItems = JSON.parse(itemsJson);
    const validatedItemsResult = z.array(BudgetItemSchema).safeParse(parsedItems);
    if (!validatedItemsResult.success) throw new Error('Invalid items format');
    items = validatedItemsResult.data.map((item) => ({
      ...item,
      accountId: item.accountId || '',
      detail: item.detail || '',
    }));
  } catch {
    return { errors: { items: ['Formato de rubros inválido.'] } };
  }

  let milestones: MilestoneItem[] = [];
  if (milestonesJson) {
    try {
      const parsedMilestones = JSON.parse(milestonesJson);
      if (parsedMilestones && parsedMilestones.length > 0) {
        const validatedMilestonesResult = z.array(MilestoneItemSchema).safeParse(parsedMilestones);
        if (!validatedMilestonesResult.success) throw new Error('Invalid milestones format');
        milestones = validatedMilestonesResult.data;
      }
    } catch {
      return { errors: { milestones: ['Formato de hitos inválido.'] } };
    }
  }

  const urls = await processFiles(formData);

  await addRequest(
    {
      ...rest,
      area: area as Area,
      justification: fullJustification,
      offSchedule: true,
      currency: 'DOP',
      supportingDocumentationUrls: urls,
      items,
      milestones,
      objetivos: undefined,
    },
    requester
  );

  revalidatePath('/requests');
  redirect('/requests');
}

export async function updateRequest(prevState: any, formData: FormData) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return {
      errors: {
        form: ['No se ha podido identificar al usuario. Por favor, inicie sesión de nuevo.'],
      },
    };
  }

  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = updateRequestSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const {
    items: itemsJson,
    requestId,
    proyecto,
    area: rawArea,
    status: rawStatus,
    retainedDocumentationUrls: _retainedRaw,
    ...rest
  } = validatedFields.data;

  const projects = await getProjects();
  const selectedProject = projects.find((p) => p.name === proyecto);
  if (selectedProject && selectedProject.assignedAmount != null) {
    const allRequests = await getRequests();
    const committedBudgetForProject = allRequests
      .filter(
        (r) =>
          r.proyecto === proyecto &&
          (r.status === 'Approved' || r.status === 'Pending' || r.status === 'En revisión') &&
          r.id !== requestId
      )
      .reduce((sum, r) => sum + (r.approvedAmount ?? r.amount), 0);

    const availableBudget = selectedProject.assignedAmount - committedBudgetForProject;

    if (rest.amount > availableBudget) {
      return {
        errors: {
          amount: [
            `El monto solicitado excede el presupuesto disponible para el proyecto (${new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(availableBudget)} disponible).`,
          ],
        },
      };
    }
  }

  const items = (JSON.parse(itemsJson) as BudgetItem[]).map((item) => ({
    ...item,
    accountId: item.accountId || '',
    detail: item.detail || '',
  }));

  const [retainedUrls, newUrls] = await Promise.all([
    resolveRetainedUrls(formData, requestId),
    processFiles(formData),
  ]);
  const combinedUrls = [...retainedUrls, ...newUrls];

  const updatedRequest = await editRequest(
    requestId,
    {
      ...rest,
      area: rawArea as Area,
      status: rawStatus || 'En revisión',
      proyecto,
      supportingDocumentationUrls: combinedUrls,
      items,
      offSchedule: false,
    },
    currentUser
  );

  if (!updatedRequest) {
    return { errors: { form: ['No se pudo actualizar la solicitud.'] } };
  }

  revalidatePath('/requests');
  revalidatePath('/requests/trash');
  revalidatePath(`/requests/${updatedRequest.id}`);
  redirect(`/requests/${updatedRequest.id}`);
}

export async function updateOffScheduleRequest(prevState: any, formData: FormData) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return {
      errors: {
        form: ['No se ha podido identificar al usuario. Por favor, inicie sesión de nuevo.'],
      },
    };
  }

  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = updateOffScheduleRequestSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const {
    items: itemsJson,
    milestones: milestonesJson,
    requestId,
    area: rawArea,
    status: rawStatus,
    retainedDocumentationUrls: _retainedRaw,
    ...rest
  } = validatedFields.data;

  const fullJustification = `Antecedentes: ${rest.antecedentes || 'N/A'}\nVinculación a otros PPP: ${rest.vinculacionPPP || 'N/A'}`;

  let items: BudgetItem[] = [];
  try {
    const parsedItems = JSON.parse(itemsJson);
    const validatedItemsResult = z.array(BudgetItemSchema).safeParse(parsedItems);
    if (!validatedItemsResult.success) throw new Error('Invalid items format');
    items = validatedItemsResult.data.map((item) => ({
      ...item,
      accountId: item.accountId || '',
      detail: item.detail || '',
    }));
  } catch {
    return { errors: { items: ['Formato de rubros inválido.'] } };
  }

  let milestones: MilestoneItem[] = [];
  if (milestonesJson) {
    try {
      const parsedMilestones = JSON.parse(milestonesJson);
      if (parsedMilestones && parsedMilestones.length > 0) {
        const validatedMilestonesResult = z.array(MilestoneItemSchema).safeParse(parsedMilestones);
        if (!validatedMilestonesResult.success) throw new Error('Invalid milestones format');
        milestones = validatedMilestonesResult.data;
      }
    } catch {
      return { errors: { milestones: ['Formato de hitos inválido.'] } };
    }
  }

  const [retainedUrls, newUrls] = await Promise.all([
    resolveRetainedUrls(formData, requestId),
    processFiles(formData),
  ]);
  const combinedUrls = [...retainedUrls, ...newUrls];

  const updatedRequest = await editRequest(
    requestId,
    {
      ...rest,
      area: rawArea as Area,
      justification: fullJustification,
      status: rawStatus || 'En revisión',
      supportingDocumentationUrls: combinedUrls,
      items,
      milestones,
      offSchedule: true,
    },
    currentUser
  );

  if (!updatedRequest) {
    return { errors: { form: ['No se pudo actualizar la solicitud fuera de POA.'] } };
  }

  revalidatePath('/requests');
  revalidatePath('/requests/trash');
  revalidatePath(`/requests/${updatedRequest.id}`);
  redirect(`/requests/${updatedRequest.id}`);
}

export async function updateRequestStatusAction(id: string, formData: FormData) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    return { error: 'No tiene privilegios de administrador para realizar esta acción.' };
  }

  const status = formData.get('status') as
    | 'Approved'
    | 'Rejected'
    | 'Modificación'
    | 'Archived'
    | 'En revisión';
  let comment = (formData.get('comment') as string) || '';
  const noRedirect = formData.get('noRedirect') === 'true';
  const approvedAmountRaw = formData.get('approvedAmount') as string;
  const approvedAmount = approvedAmountRaw
    ? parseFloat(approvedAmountRaw.replace(/[^0-9.-]+/g, ''))
    : undefined;

  if (!status) {
    return { error: 'No se proporcionó un estado válido.' };
  }

  if ((status === 'Rejected' || status === 'Modificación') && !comment.trim()) {
    return { error: 'El comentario es requerido para rechazar o devolver la solicitud.' };
  }

  if (status === 'En revisión' && !comment.trim()) {
    comment = 'La solicitud está siendo revisada por un administrador.';
  }

  if (status === 'Approved' && !comment.trim()) {
    comment = 'Solicitud aprobada.';
  }

  if (status === 'Archived' && !comment.trim()) {
    comment = 'Solicitud archivada por un administrador.';
  }

  await updateStatus(id, status, comment, currentUser, approvedAmount);
  revalidatePath('/requests');
  revalidatePath('/requests/trash');
  revalidatePath(`/requests/${id}`);

  if (noRedirect) {
    return { success: true };
  }
  redirect('/requests');
}

export async function restoreRequestAction(id: string, noRedirect = false) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    return { error: 'No tiene permisos para restaurar solicitudes.' };
  }

  await updateStatus(
    id,
    'En revisión',
    'Solicitud restaurada desde la papelera por un administrador.',
    currentUser
  );
  revalidatePath('/requests');
  revalidatePath('/requests/trash');
  revalidatePath(`/requests/${id}`);

  if (noRedirect) {
    return { success: true };
  }
  redirect(`/requests/${id}`);
}

export async function deleteRequestAction(id: string, formData?: FormData) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    return { error: 'No tiene permisos para eliminar solicitudes.' };
  }

  const noRedirect = formData?.get('noRedirect') === 'true';
  await deleteDataRequest(id);
  revalidatePath('/requests');
  revalidatePath('/requests/trash');

  if (noRedirect) {
    return { success: true };
  }
  redirect('/requests');
}

export async function addRequestCommentAction(requestId: string, commentText: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { success: false, error: 'Usuario no autenticado.' };
  }
  const trimmed = commentText.trim();
  if (!trimmed) {
    return { success: false, error: 'Escriba un comentario antes de enviar.' };
  }

  const added = await addRequestComment(requestId, trimmed, currentUser);
  if (!added) {
    return { success: false, error: 'No se pudo guardar el comentario.' };
  }

  revalidatePath('/requests');
  revalidatePath(`/requests/${requestId}`);
  return { success: true, comment: added };
}

export async function bulkUpdateRequestStatusAction(
  ids: string[],
  status: 'En revisión' | 'Archived'
) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    return { success: false, error: 'No tiene permisos de administrador.' };
  }
  if (!Array.isArray(ids) || ids.length === 0) {
    return { success: false, error: 'No hay solicitudes seleccionadas.' };
  }

  const comment =
    status === 'En revisión'
      ? 'Marcada en revisión en lote por un administrador.'
      : 'Archivada en lote por un administrador.';

  await Promise.all(ids.map((id) => updateStatus(id, status, comment, currentUser)));

  revalidatePath('/requests');
  revalidatePath('/requests/trash');
  return { success: true, updatedCount: ids.length };
}

export async function getAiSuggestion(
  justification: string,
  supportingDocumentationUrls: string[]
) {
  try {
    const suggestion = await analyzeBudgetRequest({ justification, supportingDocumentationUrls });
    return suggestion;
  } catch (error) {
    console.error('Error en la sugerencia de IA:', error);
    return { error: 'No se pudo obtener la sugerencia de IA.' };
  }
}

export async function updateProject(prevState: any, formData: FormData) {
  if (!(formData instanceof FormData) && (formData as any)?.type === 'reset') {
    return { errors: {}, success: false };
  }

  const rawData =
    formData instanceof FormData ? Object.fromEntries(formData.entries()) : (formData as any);

  if (rawData.type === 'reset') {
    return { errors: {}, success: false };
  }

  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    return { errors: { form: ['No tiene permisos para editar proyectos.'] } };
  }

  const validatedFields = updateProjectSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors, success: false };
  }

  const {
    subProducts: subProductsJson,
    subProductsToDelete: subProductsToDeleteJson,
    ...projectData
  } = validatedFields.data;

  let subProducts: SubProduct[] = [];
  if (subProductsJson) {
    try {
      subProducts = JSON.parse(subProductsJson);
      if (!Array.isArray(subProducts)) {
        return {
          errors: { form: ['Los sub-productos deben estar en un formato de lista.'] },
          success: false,
        };
      }
    } catch {
      return { errors: { form: ['Formato de sub-productos inválido.'] }, success: false };
    }
  }

  let subProductsToDelete: string[] = [];
  if (subProductsToDeleteJson) {
    try {
      const parsed = JSON.parse(subProductsToDeleteJson);
      if (Array.isArray(parsed)) {
        subProductsToDelete = parsed;
      }
    } catch {
      // Ignorar errores de parseo de eliminados
    }
  }

  const assignedAmount = (subProducts || []).reduce((projectTotal, sp) => {
    const subProductTotal = sp.budgetItems?.reduce((spTotal, item) => spTotal + item.total, 0) ?? 0;
    return projectTotal + subProductTotal;
  }, 0);

  try {
    await updateProjectData(projectData.id, {
      name: projectData.name,
      area: projectData.area as Area,
      assignedAmount,
      year: projectData.year,
      strategicAxis: projectData.strategicAxis,
      strategicObjective: projectData.strategicObjective,
      igpProduct: projectData.igpProduct,
      budgetProgram: projectData.budgetProgram,
    });

    if (Array.isArray(subProductsToDelete)) {
      for (const spId of subProductsToDelete) {
        if (typeof spId === 'string') {
          await deleteSubProduct(spId);
        }
      }
    }

    if (Array.isArray(subProducts)) {
      for (const sp of subProducts) {
        if (sp.id) {
          await updateSubProductData(sp.id, {
            name: sp.name,
            unitOfMeasure: sp.unitOfMeasure,
            annualGoal: sp.annualGoal,
            budgetItems: Array.isArray(sp.budgetItems)
              ? sp.budgetItems.map((item) => ({
                  ...item,
                  accountId: item.accountId || '',
                  detail: item.detail || '',
                }))
              : [],
          });
        } else {
          await createSubProduct({
            ...sp,
            projectId: projectData.id,
            budgetItems: Array.isArray(sp.budgetItems)
              ? sp.budgetItems.map((item) => ({
                  ...item,
                  accountId: item.accountId || '',
                  detail: item.detail || '',
                }))
              : [],
          });
        }
      }
    }

    revalidatePath('/projects');
    return { success: true, errors: {} };
  } catch (error) {
    console.error('Error updating project:', error);
    return { errors: { form: ['No se pudo actualizar el proyecto.'] }, success: false };
  }
}

export async function createProjectAction(prevState: any, formData: FormData) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    return { errors: { form: ['No tiene permisos para crear proyectos.'] }, success: false };
  }

  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = createProjectSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors, success: false };
  }

  const { subProducts: subProductsJson, ...projectData } = validatedFields.data;

  let subProducts: Partial<SubProduct>[] = [];

  try {
    const parsedSubProducts = subProductsJson ? JSON.parse(subProductsJson) : [];
    const validatedSubProducts = z.array(SubProductSchema).safeParse(parsedSubProducts);

    if (validatedSubProducts.success) {
      subProducts = validatedSubProducts.data.map((sp) => ({
        ...sp,
        budgetItems: sp.budgetItems?.map((item) => ({
          ...item,
          accountId: item.accountId || '',
          detail: item.detail || '',
        })),
      }));
    } else {
      return { errors: { subProducts: ['Formato de sub-productos inválido.'] }, success: false };
    }

    const assignedAmount = subProducts.reduce((projectTotal, sp) => {
      const subProductTotal =
        sp.budgetItems?.reduce((spTotal, item) => spTotal + item.total, 0) ?? 0;
      return projectTotal + subProductTotal;
    }, 0);

    const projectId = await createProjectInDb({
      ...projectData,
      area: projectData.area as Area,
      assignedAmount,
    });
    if (!projectId) {
      throw new Error('Failed to create project in DB.');
    }

    for (const sp of subProducts) {
      await createSubProduct({ ...sp, projectId });
    }

    revalidatePath('/projects');
    return { success: true, errors: {} };
  } catch (error) {
    console.error('Error creating project:', error);
    return { errors: { form: ['No se pudo crear el proyecto.'] }, success: false };
  }
}

export async function generateWordDocumentAction(htmlContent: string, styles: string) {
  try {
    const fileBuffer = await htmlToDocx(
      `<!DOCTYPE html><html><head><style>${styles}</style></head><body>${htmlContent}</body></html>`
    );

    if (fileBuffer instanceof Buffer) {
      return { success: true, data: fileBuffer.toString('base64') };
    }

    if (fileBuffer instanceof ArrayBuffer) {
      return { success: true, data: Buffer.from(fileBuffer).toString('base64') };
    }

    throw new Error('Generated file is not a Buffer or ArrayBuffer.');
  } catch (error: any) {
    console.error('Error generating Word document:', error);
    return { success: false, error: error.message || 'No se pudo generar el documento.' };
  }
}
