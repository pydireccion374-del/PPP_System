import { NextResponse } from 'next/server';
import { getProjects } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const projects = await getProjects();
    return NextResponse.json(projects);
  } catch (error) {
    console.error('Error in GET /api/projects:', error);
    return NextResponse.json({ error: 'No se pudieron obtener los proyectos.' }, { status: 500 });
  }
}
