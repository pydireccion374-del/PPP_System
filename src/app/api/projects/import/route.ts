import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  bulkUpsertProjectsFromImport,
  getAreas,
  getCurrentUser,
  type ProjectImportInputItem,
} from '@/lib/data';
import type { Area } from '@/lib/types';

export const dynamic = 'force-dynamic';

const subProductSchema = z.object({
  subProductId: z.string().optional(),
  name: z.string().trim().min(1, 'El nombre del sub-producto es requerido.'),
  annualGoal: z.number().finite().min(0).optional(),
  unitOfMeasure: z.string().trim().optional(),
});

const projectImportItemSchema = z.object({
  projectId: z.string().trim().optional(),
  year: z.number().int().min(2000).max(2100),
  area: z.string().trim().min(1, 'El área es requerida.'),
  name: z.string().trim().min(1, 'El nombre del proyecto es requerido.'),
  assignedAmount: z.number().finite().min(0).optional(),
  strategicAxis: z.string().trim().optional(),
  strategicObjective: z.string().trim().optional(),
  igpProduct: z.string().trim().optional(),
  budgetProgram: z.string().trim().optional(),
  subProducts: z.array(subProductSchema),
});

const importPayloadSchema = z.object({
  items: z.array(projectImportItemSchema).min(1, 'Debe enviar al menos un proyecto para importar.'),
});

function normalizeKey(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export async function POST(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'No tiene permisos de administrador para importar proyectos.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = importPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'El formato de los datos a importar no es válido.',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const areas = await getAreas();
    const areaLookup = new Map<string, Area>();
    areas.forEach((a) => {
      areaLookup.set(normalizeKey(a.name), a.name);
    });

    const sanitizedItems: ProjectImportInputItem[] = [];
    for (const item of parsed.data.items) {
      const matchedArea = areaLookup.get(normalizeKey(item.area));
      if (!matchedArea) {
        return NextResponse.json(
          { error: `Área no reconocida en el catálogo: "${item.area}".` },
          { status: 400 }
        );
      }
      sanitizedItems.push({
        ...item,
        area: matchedArea,
      });
    }

    const result = await bulkUpsertProjectsFromImport(sanitizedItems);

    revalidatePath('/projects');
    revalidatePath('/poa-monitoring');
    revalidatePath('/exercises');

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('Error in POST /api/projects/import:', error);
    return NextResponse.json(
      { error: 'Ocurrió un error al guardar los proyectos en la base de datos.' },
      { status: 500 }
    );
  }
}
