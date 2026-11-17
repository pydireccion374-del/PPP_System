import { NextRequest, NextResponse } from 'next/server';
import { getPoaMonitoringData, updatePoaMonitoringData } from '@/lib/data';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const quarterlyDataSchema = z.object({
  programmed: z.number(),
  executed: z.number(),
  status: z.enum([
    'Completado',
    'Meta Cumplida',
    'En Ejecución',
    'Planificado',
    'Retrasado',
    'Sin Ejecución',
    'Cancelado',
    'Pospuesto',
    'No Reportado',
  ]),
  observation: z.string().optional(),
  evidenceUrl: z.string().optional(),
});

const patchSchema = z.object({
  projectId: z.string().min(1),
  subProductId: z.string().min(1),
  year: z.number().int(),
  quarters: z.object({
    '1': quarterlyDataSchema,
    '2': quarterlyDataSchema,
    '3': quarterlyDataSchema,
    '4': quarterlyDataSchema,
  }),
});

export async function GET(req: NextRequest) {
  try {
    const yearParam = req.nextUrl.searchParams.get('year');
    const year = yearParam ? parseInt(yearParam, 10) : new Date().getFullYear();
    const safeYear = Number.isNaN(year) ? new Date().getFullYear() : year;
    const data = await getPoaMonitoringData(safeYear);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error in GET /api/poa-monitoring:', error);
    return NextResponse.json({ error: 'No se pudieron obtener los datos de monitoreo.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Datos de monitoreo inválidos.' }, { status: 400 });
    }
    await updatePoaMonitoringData(parsed.data);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in PATCH /api/poa-monitoring:', error);
    return NextResponse.json({ error: 'No se pudo actualizar el monitoreo POA.' }, { status: 500 });
  }
}
