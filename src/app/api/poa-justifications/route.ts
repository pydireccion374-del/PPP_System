import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPoaReportJustifications, savePoaReportJustifications } from '@/lib/data';

export const dynamic = 'force-dynamic';

const patchSchema = z.object({
  year: z.number().int(),
  entries: z.record(z.string(), z.string()),
});

export async function GET(req: NextRequest) {
  try {
    const yearParam = req.nextUrl.searchParams.get('year');
    const year = yearParam ? parseInt(yearParam, 10) : new Date().getFullYear();
    const safeYear = Number.isNaN(year) ? new Date().getFullYear() : year;
    const entries = await getPoaReportJustifications(safeYear);
    return NextResponse.json({ year: safeYear, entries });
  } catch (error) {
    console.error('Error in GET /api/poa-justifications:', error);
    return NextResponse.json(
      { error: 'No se pudieron obtener las justificaciones del informe POA.' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Datos de justificaciones inválidos.' }, { status: 400 });
    }
    await savePoaReportJustifications(parsed.data.year, parsed.data.entries);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in PATCH /api/poa-justifications:', error);
    return NextResponse.json(
      { error: 'No se pudieron guardar las justificaciones del informe POA.' },
      { status: 500 }
    );
  }
}
