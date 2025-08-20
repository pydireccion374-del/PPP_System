
'use client';

import { useState, useMemo } from 'react';
import type { Project, AreaDetails } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CopyButton } from './copy-button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EditProjectForm } from '@/components/edit-project-form';
import { Input } from '@/components/ui/input';
import { getProjects, getAreas } from '@/lib/data';
import React from 'react';

export default function ProjectsPage() {
    const [allProjects, setAllProjects] = React.useState<Project[]>([]);
    const [allAreas, setAllAreas] = React.useState<AreaDetails[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    
    const [nameFilter, setNameFilter] = useState('');
    const [subProductFilter, setSubProductFilter] = useState('');
    const [igpProductFilter, setIgpProductFilter] = useState('');
    const [budgetProgramFilter, setBudgetProgramFilter] = useState('');
    const [areaFilter, setAreaFilter] = useState('');

    React.useEffect(() => {
        async function fetchData() {
            setIsLoading(true);
            const [projects, areas] = await Promise.all([
                getProjects(),
                getAreas()
            ]);
            setAllProjects(projects);
            setAllAreas(areas);
            setIsLoading(false);
        }
        fetchData();
    }, []);

    const filteredProjects = useMemo(() => {
        return allProjects.filter(project => {
            return (
                (project.name?.toLowerCase() || '').includes(nameFilter.toLowerCase()) &&
                (project.subProduct?.toLowerCase() || '').includes(subProductFilter.toLowerCase()) &&
                (project.igpProduct?.toLowerCase() || '').includes(igpProductFilter.toLowerCase()) &&
                (project.budgetProgram?.toLowerCase() || '').includes(budgetProgramFilter.toLowerCase()) &&
                (project.area?.toLowerCase() || '').includes(areaFilter.toLowerCase())
            );
        });
    }, [allProjects, nameFilter, subProductFilter, igpProductFilter, budgetProgramFilter, areaFilter]);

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

    const textToCopy = formatForCopy(filteredProjects);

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
                                <TableRow>
                                    <TableHead><Input placeholder="Filtrar..." value={nameFilter} onChange={e => setNameFilter(e.target.value)} /></TableHead>
                                    <TableHead><Input placeholder="Filtrar..." value={subProductFilter} onChange={e => setSubProductFilter(e.target.value)} /></TableHead>
                                    <TableHead><Input placeholder="Filtrar..." value={igpProductFilter} onChange={e => setIgpProductFilter(e.target.value)} /></TableHead>
                                    <TableHead><Input placeholder="Filtrar..." value={budgetProgramFilter} onChange={e => setBudgetProgramFilter(e.target.value)} /></TableHead>
                                    <TableHead><Input placeholder="Filtrar..." value={areaFilter} onChange={e => setAreaFilter(e.target.value)} /></TableHead>
                                    <TableHead></TableHead>
                                    <TableHead></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    [...Array(5)].map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell colSpan={7} className="p-0">
                                                <div className="h-12 w-full bg-muted animate-pulse rounded-md" />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : filteredProjects.map(project => (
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
                                {!isLoading && filteredProjects.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center h-24">No se encontraron proyectos.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
