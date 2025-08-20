
import { getProjects, getAreas } from '@/lib/data';
import type { Project, AreaDetails } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CopyButton } from './copy-button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EditProjectForm } from '@/components/edit-project-form';

export default async function ProjectsPage() {
    const [allProjects, allAreas] = await Promise.all([
        getProjects(),
        getAreas()
    ]);

    const formatForCopy = (projects: Project[]) => {
        let text = 'Proyecto\tSub-Producto\tProducto IGP\tPrograma Presupuestario\tÁrea\tMonto Asignado\n';
        projects.forEach(project => {
            const budget = project.assignedAmount != null
                ? new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(project.assignedAmount)
                : 'N/A';
            text += `${project.name}\t${project.subProduct || 'N/A'}\t${project.igpProduct || 'N/A'}\t${project.budgetProgram || 'N/A'}\t${project.area}\t${budget}\n`;
        });
        return text;
    };

    const textToCopy = formatForCopy(allProjects);

    return (
        <div className="flex flex-col gap-6">
            <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                        <CardTitle>Todos los Proyectos</CardTitle>
                        <CardDescription>Lista de todos los proyectos con su área y presupuesto asignado.</CardDescription>
                    </div>
                    <CopyButton textToCopy={textToCopy} />
                </CardHeader>
                <CardContent>
                    <div className="rounded-lg border">
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Proyecto</TableHead>
                                    <TableHead>Sub-Producto</TableHead>
                                    <TableHead>Producto IGP</TableHead>
                                    <TableHead>Programa Presupuestario</TableHead>
                                    <TableHead>Área</TableHead>
                                    <TableHead className="text-right">Monto Asignado</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {allProjects.map(project => (
                                    <TableRow key={project.id}>
                                        <TableCell className="font-medium">{project.name}</TableCell>
                                        <TableCell>{project.subProduct || 'N/A'}</TableCell>
                                        <TableCell>{project.igpProduct || 'N/A'}</TableCell>
                                        <TableCell>{project.budgetProgram || 'N/A'}</TableCell>
                                        <TableCell>{project.area}</TableCell>
                                        <TableCell className="text-right font-medium">
                                            {project.assignedAmount != null
                                                ? new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(project.assignedAmount)
                                                : <span className="text-xs text-muted-foreground">N/A</span>
                                            }
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <EditProjectForm project={project} areas={allAreas} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

    
