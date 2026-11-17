import { NextResponse } from 'next/server';
import { getAreas } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const areas = await getAreas();
    return NextResponse.json(areas);
  } catch (error) {
    console.error('Error in GET /api/areas:', error);
    return NextResponse.json({ error: 'No se pudieron obtener las áreas.' }, { status: 500 });
  }
}
