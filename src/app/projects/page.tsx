
import { getProjects, getAreas } from '@/lib/data';
import type { Project, AreaDetails } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CopyButton } from './copy-button';

export default async function ProjectsPage() {
    const [allProjects, allAreas] = await Promise.all([
        getProjects(),
        getAreas()
    ]);

    const projectsByArea = allAreas.reduce((acc, area) => {
        acc[area.name] = allProjects.filter(p => p.area === area.name);
        return acc;
    }, {} as Record<string, Project[]>);

    const formatForCopy = (areaName: string, projects: Project[]) => {
        let text = `${areaName}\n\n`;
        projects.forEach(project => {
            const budget = project.assignedAmount != null 
                ? new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(project.assignedAmount)
                : 'Sin presupuesto asignado';
            text += `- ${project.name}: ${budget}\n`;
        });
        return text;
    };

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Proyectos por Área</h1>
                <p className="text-muted-foreground">
                    Lista de todos los proyectos y sus presupuestos, agrupados por área.
                </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allAreas.map(area => {
                    const projects = projectsByArea[area.name] || [];
                    if (projects.length === 0) return null;

                    const textToCopy = formatForCopy(area.name, projects);

                    return (
                        <Card key={area.id}>
                            <CardHeader className="flex flex-row items-start justify-between">
                                <div>
                                    <CardTitle className="text-base">{area.name}</CardTitle>
                                    <CardDescription>{projects.length} {projects.length === 1 ? 'proyecto' : 'proyectos'}</CardDescription>
                                </div>
                                <CopyButton textToCopy={textToCopy} />
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2 text-sm">
                                    {projects.map(project => (
                                        <li key={project.id} className="flex justify-between items-start">
                                            <span className="flex-1 pr-2">{project.name}</span>
                                            <span className="font-medium whitespace-nowrap">
                                                {project.assignedAmount != null 
                                                    ? new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(project.assignedAmount)
                                                    : <span className="text-xs text-muted-foreground">N/A</span>
                                                }
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
