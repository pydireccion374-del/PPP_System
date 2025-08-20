
'use client';

import { useState, useMemo } from 'react';
import type { Project, AreaDetails } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CopyButton } from './copy-button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EditProjectForm } from '@/components/edit-project-form';
import { getProjects, getAreas } from '@/lib/data';
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

type SortConfig = {
  key: keyof Project;
  direction: 'ascending' | 'descending';
};

export default function ProjectsPage() {
    const [allProjects, setAllProjects] = React.useState<Project[]>([]);
    const [allAreas, setAllAreas] = React.useState<AreaDetails[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [sortConfig, setSortConfig] = useState<SortConfig | null>({ key: 'name', direction: 'ascending' });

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

    const sortedProjects = useMemo(() => {
        let sortableProjects = [...allProjects];
        if (sortConfig !== null) {
            sortableProjects.sort((a, b) => {
                const aValue = a[sortConfig.key];
                const bValue = b[sortConfig.key];

                if (aValue === undefined || aValue === null) return 1;
                if (bValue === undefined || bValue === null) return -1;

                if (typeof aValue === 'number' && typeof bValue === 'number') {
                     if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
                     if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
                     return 0;
                }
                
                if (String(aValue).toLowerCase() < String(bValue).toLowerCase()) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (String(aValue).toLowerCase() > String(bValue).toLowerCase()) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableProjects;
    }, [allProjects, sortConfig]);

    const requestSort = (key: keyof Project) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const SortableHeader = ({ column, label }: { column: keyof Project; label: string }) => (
        <Button variant="ghost" onClick={() => requestSort(column)} className="px-1">
          {label}
          <ArrowUpDown className={cn("ml-2 h-4 w-4", sortConfig?.key === column ? 'text-foreground' : 'text-muted-foreground/50')} />
        </Button>
      );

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

    const textToCopy = formatForCopy(sortedProjects);

    return (
        <div className="flex flex-col gap-6">
            <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                        <CardTitle>Todos los Proyectos</CardTitle>
                        <CardDescription>Lista de todos los proyectos. Haga clic en los encabezados para ordenar.</CardDescription>
                    </div>
                    <CopyButton textToCopy={textToCopy} />
                </CardHeader>
                <CardContent>
                    <div className="rounded-lg border">
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead><SortableHeader column="name" label="Proyecto" /></TableHead>
                                    <TableHead><SortableHeader column="subProduct" label="Sub-Producto" /></TableHead>
                                    <TableHead><SortableHeader column="igpProduct" label="Producto IGP" /></TableHead>
                                    <TableHead><SortableHeader column="budgetProgram" label="Programa Presupuestario" /></TableHead>
                                    <TableHead><SortableHeader column="area" label="Área" /></TableHead>
                                    <TableHead className="text-right"><SortableHeader column="assignedAmount" label="Monto Asignado" /></TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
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
                                ) : sortedProjects.map(project => (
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
                                {!isLoading && sortedProjects.length === 0 && (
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
