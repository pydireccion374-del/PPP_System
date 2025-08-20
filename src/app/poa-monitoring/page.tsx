
import { getProjects } from '@/lib/data';
import type { Project } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Briefcase, Percent, CheckCircle, Play, Calendar, AlertTriangle, PauseCircle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default async function PoaMonitoringPage() {
    const projects: Project[] = await getProjects();
    const totalProjects = projects.length;
    
    // Placeholder for progress calculation
    const overallProgress = 100;
    const completedProjects = 0;
    const inProgressProjects = 0;
    const plannedProjects = projects.length;
    const delayedProjects = 0;
    const noProgressProjects = 0;


    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Monitoreo de POA</h1>
                <p className="text-muted-foreground">
                    Esta página mostrará el monitoreo del Plan Operativo Anual.
                </p>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total de Proyectos</CardTitle>
                        <Briefcase className="h-6 w-6 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalProjects}</div>
                        <p className="text-xs text-muted-foreground">
                            Número total de proyectos en el POA.
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Progreso General</CardTitle>
                        <Percent className="h-6 w-6 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{overallProgress}%</div>
                        <p className="text-xs text-muted-foreground mb-2">
                            Porcentaje de completitud de los proyectos.
                        </p>
                        <Progress value={overallProgress} />
                    </CardContent>
                </Card>
            </div>

             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Completados</CardTitle>
                        <CheckCircle className="h-6 w-6 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-500">{completedProjects}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">En Ejecución</CardTitle>
                        <Play className="h-6 w-6 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-500">{inProgressProjects}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Planificados</CardTitle>
                        <Calendar className="h-6 w-6 text-gray-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-500">{plannedProjects}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Retrasados</CardTitle>
                        <AlertTriangle className="h-6 w-6 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-500">{delayedProjects}</div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Sin Avances</CardTitle>
                        <PauseCircle className="h-6 w-6 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-500">{noProgressProjects}</div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Detalles del Monitoreo</CardTitle>
                    <CardDescription>Más detalles y gráficos sobre el progreso del POA.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Proyecto</TableHead>
                                <TableHead>Sub-Producto</TableHead>
                                <TableHead>Meta Anual</TableHead>
                                <TableHead>Unidad de Medida</TableHead>
                                <TableHead className="text-right">% Avance</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {projects.map(project => (
                                (project.subProducts && project.subProducts.length > 0) ? project.subProducts.map((sp, index) => (
                                    <TableRow key={`${project.id}-${index}`}>
                                        {index === 0 && <TableCell rowSpan={project.subProducts.length} className="align-top font-medium">{project.name}</TableCell>}
                                        <TableCell>{sp.name}</TableCell>
                                        <TableCell>{sp.annualGoal || 'N/A'}</TableCell>
                                        <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                                        <TableCell className="text-right">0%</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow key={project.id}>
                                        <TableCell className="align-top font-medium">{project.name}</TableCell>
                                        <TableCell>N/A</TableCell>
                                        <TableCell>N/A</TableCell>
                                        <TableCell>N/A</TableCell>
                                        <TableCell className="text-right">0%</TableCell>
                                    </TableRow>
                                )
                            ))}
                             {projects.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">No hay proyectos para mostrar.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
