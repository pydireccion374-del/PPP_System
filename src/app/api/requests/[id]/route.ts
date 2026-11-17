import { NextRequest, NextResponse } from 'next/server';
import { getRequestById } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const request = await getRequestById(decodeURIComponent(id));
    if (!request) {
      return NextResponse.json({ error: 'Solicitud no encontrada.' }, { status: 404 });
    }
    return NextResponse.json(request);
  } catch (error) {
    console.error('Error in GET /api/requests/[id]:', error);
    return NextResponse.json({ error: 'No se pudo obtener la solicitud.' }, { status: 500 });
  }
}
