
'use client';

import { useState, useMemo, Fragment } from 'react';
import type { Project, AreaDetails, SubProduct } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CopyButton } from './copy-button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EditProjectForm } from '@/components/edit-project-form';
import { getProjects, getAreas } from '@/lib/data';
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, ChevronDown, ChevronRight, PiggyBank, Briefcase, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDebouncedCallback } from 'use-debounce';

type SortConfig = {
  key: keyof Project | 'subProductName' | 'subProductIgp' | 'subProductBudget';
  direction: 'ascending' | 'descending';
};

export default function ProjectsPage() {
    const [allProjects, setAllProjects] = React.useState<Project[]>([]);
    const [allAreas, setAllAreas] = React.useState<AreaDetails[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [sortConfig, setSortConfig] = useState<SortConfig | null>({ key: 'name', direction: 'ascending' });
    const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({});
    const [areaFilter, setAreaFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const handleDebouncedSearch = useDebouncedCallback((value: string) => {
        setSearchQuery(value);
    }, 300);

    const fetchProjects = async () => {
        const projects = await getProjects();
        setAllProjects(projects);
    };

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
            const areaMatch = areaFilter === 'all' || project.area === areaFilter;
            const searchMatch = !searchQuery ||
                project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                project.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (project.igpProduct || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (project.budgetProgram || '').toLowerCase().includes(searchQuery.toLowerCase());
            return areaMatch && searchMatch;
        });
    }, [allProjects, areaFilter, searchQuery]);

    const sortedProjects = useMemo(() => {
        let sortableProjects = [...filteredProjects];
        if (sortConfig !== null) {
            sortableProjects.sort((a, b) => {
                const aValue = a[sortConfig.key as keyof Project];
                const bValue = b[sortConfig.key as keyof Project];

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
    }, [filteredProjects, sortConfig]);
    
    const totalAssignedBudget = useMemo(() => {
        return filteredProjects.reduce((sum, p) => sum + (p.assignedAmount ?? 0), 0);
    }, [filteredProjects]);

    const requestSort = (key: SortConfig['key']) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };
    
    const toggleProjectExpansion = (projectId: string) => {
        setExpandedProjects(prev => ({ ...prev, [projectId]: !prev[projectId] }));
    };

    const SortableHeader = ({ column, label }: { column: SortConfig['key']; label: string }) => (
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
            if (project.subProducts && project.subProducts.length > 0) {
              project.subProducts.forEach(sp => {
                text += `${project.name}\t${sp.name || 'N/A'}\t${project.igpProduct || 'N/A'}\t${project.budgetProgram || 'N/A'}\t${project.area}\t${budget}\n`;
              })
            } else {
              text += `${project.name}\tN/A\t${project.igpProduct || 'N/A'}\t${project.budgetProgram || 'N/A'}\t${project.area}\t${budget}\n`;
            }
        });
        return text;
    };

    const textToCopy = formatForCopy(sortedProjects);

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Presupuesto Total Asignado</CardTitle>
                        <PiggyBank className="h-6 w-6 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(totalAssignedBudget)}</div>
                        <p className="text-xs text-muted-foreground">
                            {areaFilter === 'all' ? 'Suma de todos los proyectos' : `Suma para ${areaFilter}`}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total de Proyectos</CardTitle>
                        <Briefcase className="h-6 w-6 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{filteredProjects.length}</div>
                        <p className="text-xs text-muted-foreground">
                            {areaFilter === 'all' ? 'Número total de proyectos existentes' : `Proyectos en ${areaFilter}`}
                        </p>
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader>
                    <div>
                        <CardTitle>Todos los Proyectos</CardTitle>
                        <CardDescription>Busque, filtre y ordene la lista de todos los proyectos.</CardDescription>
                    </div>
                     <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full pt-4">
                        <Select value={areaFilter} onValueChange={setAreaFilter}>
                            <SelectTrigger className="w-full sm:w-[240px]">
                                <SelectValue placeholder="Filtrar por área" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todas las Áreas</SelectItem>
                                {allAreas.map(area => <SelectItem key={area.id} value={area.name}>{area.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <div className="relative flex-grow">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Buscar por proyecto o área..."
                                className="pl-8 w-full"
                                onChange={(e) => handleDebouncedSearch(e.target.value)}
                            />
                        </div>
                        <CopyButton textToCopy={textToCopy} />
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="rounded-lg border">
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[50px]"></TableHead>
                                    <TableHead><SortableHeader column="name" label="Proyecto" /></TableHead>
                                    <TableHead><SortableHeader column="area" label="Área" /></TableHead>
                                    <TableHead><SortableHeader column="igpProduct" label="Producto IGP" /></TableHead>
                                    <TableHead><SortableHeader column="budgetProgram" label="Programa Presupuestario" /></TableHead>
                                    <TableHead className="text-right"><SortableHeader column="assignedAmount" label="Monto Asignado" /></TableHead>
                                    <TableHead className="text-right w-[100px]">Acciones</TableHead>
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
                                    <Fragment key={project.id}>
                                        <TableRow>
                                            <TableCell>
                                                <Button variant="ghost" size="icon" onClick={() => toggleProjectExpansion(project.id)}>
                                                    {expandedProjects[project.id] ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                                </Button>
                                            </TableCell>
                                            <TableCell className="font-medium">{project.name}</TableCell>
                                            <TableCell>{project.area}</TableCell>
                                            <TableCell>{project.igpProduct || 'N/A'}</TableCell>
                                            <TableCell>{project.budgetProgram || 'N/A'}</TableCell>
                                            <TableCell className="text-right font-medium">
                                                {project.assignedAmount != null
                                                    ? new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(project.assignedAmount)
                                                    : <span className="text-xs text-muted-foreground">N/A</span>
                                                }
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <EditProjectForm project={project} areas={allAreas} onProjectUpdate={fetchProjects} />
                                            </TableCell>
                                        </TableRow>
                                        {expandedProjects[project.id] && (
                                            <TableRow>
                                                <TableCell colSpan={7} className="p-0">
                                                    <div className="p-4 bg-muted/50">
                                                        {project.subProducts && project.subProducts.length > 0 && project.subProducts.some(sp => sp.name !== 'N/A') ? (
                                                        <>
                                                            <h4 className="font-semibold mb-2">Sub-Productos:</h4>
                                                            <Table>
                                                                <TableHeader>
                                                                    <TableRow>
                                                                        <TableHead>Nombre</TableHead>
                                                                    </TableRow>
                                                                </TableHeader>
                                                                <TableBody>
                                                                    {project.subProducts.map((sp, index) => (
                                                                        sp.name !== 'N/A' &&
                                                                        <TableRow key={index}>
                                                                            <TableCell>{sp.name || 'N/A'}</TableCell>
                                                                        </TableRow>
                                                                    ))}
                                                                </TableBody>
                                                            </Table>
                                                        </>
                                                        ) : (
                                                            <p className="text-sm text-muted-foreground">Este proyecto no tiene sub-productos definidos.</p>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </Fragment>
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
