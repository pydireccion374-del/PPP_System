import { NextResponse } from 'next/server';
import { getRequests } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const requests = await getRequests();
    return NextResponse.json(requests);
  } catch (error) {
    console.error('Error in GET /api/requests:', error);
    return NextResponse.json({ error: 'No se pudieron obtener las solicitudes.' }, { status: 500 });
  }
}
