
'use client';

import { useState, useMemo, Fragment, useEffect } from 'react';
import type { Project, AreaDetails, SubProduct, AccountingAccount } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CopyButton } from './copy-button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EditProjectForm } from '@/components/edit-project-form';
import { getProjects, getAreas } from '@/lib/data';
import { accountingAccounts } from '@/lib/accounting-data';
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, ChevronDown, ChevronRight, PiggyBank, Briefcase, Search, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDebouncedCallback } from 'use-debounce';
import Link from 'next/link';
import { AddProjectForm } from '@/components/add-project-form';

type SortConfig = {
  key: keyof Project | 'subProductName' | 'subProductIgp' | 'subProductBudget';
  direction: 'ascending' | 'descending';
};

export default function ProjectsPage() {
    const [allProjects, setAllProjects] = React.useState<Project[]>([]);
    const [allAreas, setAllAreas] = React.useState<AreaDetails[]>([]);
    const [allAccountingAccounts, setAllAccountingAccounts] = React.useState<AccountingAccount[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [sortConfig, setSortConfig] = useState<SortConfig | null>({ key: 'name', direction: 'ascending' });
    const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({});
    const [areaFilter, setAreaFilter] = useState('all');
    
    // Set initial filter to empty to avoid hydration mismatch, then set to current year on client mount.
    const [yearFilter, setYearFilter] = useState<string>('');
    const [isYearFilterInitialized, setIsYearFilterInitialized] = useState(false);

    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (!isYearFilterInitialized) {
            setYearFilter(new Date().getFullYear().toString());
            setIsYearFilterInitialized(true);
        }
    }, [isYearFilterInitialized]);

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
            setAllAccountingAccounts(accountingAccounts);
            setIsLoading(false);
        }
        fetchData();
    }, []);

    const projectYears = useMemo(() => {
        const years = new Set(allProjects.map(p => p.year).filter(y => y != null));
        return Array.from(years).sort((a, b) => b! - a!);
    }, [allProjects]);

    const filteredProjects = useMemo(() => {
        if (!isYearFilterInitialized) return []; // Don't render until the year filter is set
        return allProjects.filter(project => {
            const areaMatch = areaFilter === 'all' || project.area === areaFilter;
            const yearMatch = yearFilter === 'all' || project.year?.toString() === yearFilter;
            const searchMatch = !searchQuery ||
                project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                project.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (project.igpProduct || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (project.budgetProgram || '').toLowerCase().includes(searchQuery.toLowerCase());
            return areaMatch && yearMatch && searchMatch;
        });
    }, [allProjects, areaFilter, yearFilter, searchQuery, isYearFilterInitialized]);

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
        let text = 'Proyecto\tÁrea\tEje Estratégico\tObjetivo Estratégico\tProducto IGP\tPrograma Presupuestario\tMonto Asignado\n';
        projects.forEach(project => {
            const budget = project.assignedAmount != null
                ? new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(project.assignedAmount)
                : 'N/A';
            
            text += `${project.name}\t${project.area}\t${project.strategicAxis || 'N/A'}\t${project.strategicObjective || 'N/A'}\t${project.igpProduct || 'N/A'}\t${project.budgetProgram || 'N/A'}\t${budget}\n`;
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
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Todos los Proyectos</CardTitle>
                            <CardDescription>Busque, filtre y ordene la lista de todos los proyectos.</CardDescription>
                        </div>
                        <div className='flex items-center gap-2'>
                            <AddProjectForm areas={allAreas} onProjectAdd={fetchProjects} accountingAccounts={allAccountingAccounts} />
                            <Button asChild>
                                <Link href="/exercises">
                                    Ver Ejercicios
                                </Link>
                            </Button>
                        </div>
                    </div>
                     <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full pt-4">
                        <Select value={yearFilter} onValueChange={setYearFilter}>
                            <SelectTrigger className="w-full sm:w-[180px]">
                                <SelectValue placeholder="Filtrar por año" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos los Años</SelectItem>
                                {projectYears.map(year => <SelectItem key={year} value={String(year)}>{year}</SelectItem>)}
                            </SelectContent>
                        </Select>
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
                                    <TableHead><SortableHeader column="strategicAxis" label="Eje Estratégico" /></TableHead>
                                    <TableHead><SortableHeader column="strategicObjective" label="Objetivo Estratégico" /></TableHead>
                                    <TableHead><SortableHeader column="igpProduct" label="Producto IGP" /></TableHead>
                                    <TableHead><SortableHeader column="budgetProgram" label="Programa Presupuestario" /></TableHead>
                                    <TableHead className="text-right"><SortableHeader column="assignedAmount" label="Monto Asignado" /></TableHead>
                                    <TableHead className="text-right w-[100px]">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading || !isYearFilterInitialized ? (
                                    [...Array(5)].map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell colSpan={9} className="p-0">
                                                <div className="h-12 w-full bg-muted animate-pulse rounded-md" />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : sortedProjects.map(project => (
                                    <Fragment key={project.id}>
                                        <TableRow>
                                            <TableCell>
                                                {project.subProducts && project.subProducts.length > 0 && (
                                                    <Button variant="ghost" size="icon" onClick={() => toggleProjectExpansion(project.id)}>
                                                        {expandedProjects[project.id] ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                                    </Button>
                                                )}
                                            </TableCell>
                                            <TableCell className="font-medium">{project.name}</TableCell>
                                            <TableCell>{project.area}</TableCell>
                                            <TableCell>{project.strategicAxis || 'N/A'}</TableCell>
                                            <TableCell>{project.strategicObjective || 'N/A'}</TableCell>
                                            <TableCell>{project.igpProduct || 'N/A'}</TableCell>
                                            <TableCell>{project.budgetProgram || 'N/A'}</TableCell>
                                            <TableCell className="text-right font-medium">
                                                {project.assignedAmount != null
                                                    ? new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(project.assignedAmount)
                                                    : <span className="text-xs text-muted-foreground">N/A</span>
                                                }
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <EditProjectForm project={project} areas={allAreas} onProjectUpdate={fetchProjects} accountingAccounts={allAccountingAccounts} />
                                            </TableCell>
                                        </TableRow>
                                        {expandedProjects[project.id] && (
                                            <TableRow>
                                                <TableCell colSpan={9} className='p-0'>
                                                     <div className="p-4 bg-muted/50">
                                                        <h4 className="font-semibold text-sm mb-2 pl-2">Sub-Productos</h4>
                                                         <Table>
                                                            <TableHeader>
                                                                <TableRow>
                                                                    <TableHead>Nombre</TableHead>
                                                                    <TableHead>Unidad de Medida</TableHead>
                                                                    <TableHead className="text-right">Meta Anual</TableHead>
                                                                </TableRow>
                                                            </TableHeader>
                                                            <TableBody>
                                                            {project.subProducts && project.subProducts.length > 0 ? (
                                                                project.subProducts.map(sp => (
                                                                    <TableRow key={sp.id}>
                                                                        <TableCell>{sp.name}</TableCell>
                                                                        <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                                                                        <TableCell className="text-right">{sp.annualGoal ?? 'N/A'}</TableCell>
                                                                    </TableRow>
                                                                ))
                                                            ) : (
                                                                <TableRow>
                                                                    <TableCell colSpan={3} className="text-center text-muted-foreground">No hay sub-productos para este proyecto.</TableCell>
                                                                </TableRow>
                                                            )}
                                                            </TableBody>
                                                        </Table>
                                                     </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </Fragment>
                                ))}
                                {!isLoading && sortedProjects.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={9} className="text-center h-24">No se encontraron proyectos.</TableCell>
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
