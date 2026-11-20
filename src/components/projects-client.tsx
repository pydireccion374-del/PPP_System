'use client';

import React, { useState, useMemo, Fragment } from 'react';
import type { Project, AreaDetails, AccountingAccount } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CopyButton } from '@/app/projects/copy-button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EditProjectForm } from '@/components/edit-project-form';
import { getProjects } from '@/lib/data';
import { Button } from '@/components/ui/button';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  PiggyBank,
  Briefcase,
  Search,
  FilterX,
  FolderSearch,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDebouncedCallback } from 'use-debounce';
import Link from 'next/link';
import { AddProjectForm } from '@/components/add-project-form';
import { ProjectsImportDialog } from '@/components/projects-import-dialog';
import { compareNaturalEs } from '@/lib/poa-calculations';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

type SortConfig = {
  key: keyof Project | 'subProductName' | 'subProductIgp' | 'subProductBudget';
  direction: 'ascending' | 'descending';
};

interface ProjectsClientProps {
  initialProjects: Project[];
  initialAreas: AreaDetails[];
  accountingAccounts: AccountingAccount[];
}

export function ProjectsClient({
  initialProjects,
  initialAreas,
  accountingAccounts,
}: ProjectsClientProps) {
  const [allProjects, setAllProjects] = useState<Project[]>(initialProjects);
  const [sortConfig, setSortConfig] = useState<SortConfig | null>({
    key: 'name',
    direction: 'ascending',
  });
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({});
  const [areaFilter, setAreaFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentYearStr = new Date().getFullYear().toString();
  const yearFilter = searchParams.get('year') || currentYearStr;

  const handleDebouncedSearch = useDebouncedCallback((value: string) => {
    setSearchQuery(value);
  }, 250);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    handleDebouncedSearch(value);
  };

  const handleYearChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('year', value);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const refreshProjects = async () => {
    const projects = await getProjects();
    setAllProjects(projects);
    router.refresh();
  };

  const projectYears = useMemo(() => {
    const years = new Set(allProjects.map((p) => p.year).filter((y): y is number => y != null));
    return Array.from(years).sort((a, b) => b - a);
  }, [allProjects]);

  const filteredProjects = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return allProjects.filter((project) => {
      const areaMatch = areaFilter === 'all' || project.area === areaFilter;
      const yearMatch = yearFilter === 'all' || project.year?.toString() === yearFilter;
      const searchMatch =
        !normalizedQuery ||
        project.name.toLowerCase().includes(normalizedQuery) ||
        project.area.toLowerCase().includes(normalizedQuery) ||
        (project.igpProduct || '').toLowerCase().includes(normalizedQuery) ||
        (project.budgetProgram || '').toLowerCase().includes(normalizedQuery) ||
        (project.subProducts || []).some((sp) => sp.name.toLowerCase().includes(normalizedQuery));
      return areaMatch && yearMatch && searchMatch;
    });
  }, [allProjects, areaFilter, yearFilter, searchQuery]);

  const sortedProjects = useMemo(() => {
    const sortableProjects = [...filteredProjects];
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

        const comparison = compareNaturalEs(String(aValue), String(bValue));
        return sortConfig.direction === 'ascending' ? comparison : -comparison;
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
    setExpandedProjects((prev) => ({ ...prev, [projectId]: !prev[projectId] }));
  };

  const SortableHeader = ({
    column,
    label,
    className,
  }: {
    column: SortConfig['key'];
    label: string;
    className?: string;
  }) => (
    <Button variant="ghost" onClick={() => requestSort(column)} className={cn('px-1', className)}>
      {label}
      <ArrowUpDown
        className={cn(
          'ml-2 h-4 w-4',
          sortConfig?.key === column ? 'text-foreground' : 'text-muted-foreground/50'
        )}
      />
    </Button>
  );

  const formatForCopy = (projects: Project[]) => {
    let text =
      'Proyecto\tÁrea\tEje Estratégico\tObjetivo Estratégico\tProducto IGP\tPrograma Presupuestario\tMonto Asignado\n';
    projects.forEach((project) => {
      const budget =
        project.assignedAmount != null
          ? new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(
              project.assignedAmount
            )
          : 'N/A';

      text += `${project.name}\t${project.area}\t${project.strategicAxis || 'N/A'}\t${project.strategicObjective || 'N/A'}\t${project.igpProduct || 'N/A'}\t${project.budgetProgram || 'N/A'}\t${budget}\n`;
    });
    return text;
  };

  const textToCopy = formatForCopy(sortedProjects);
  const exercisesHref = searchParams.get('year')
    ? `/exercises?year=${encodeURIComponent(yearFilter)}`
    : '/exercises';
  const filtersAreActive = areaFilter !== 'all' || searchInput !== '';

  const resetFilters = () => {
    setAreaFilter('all');
    setSearchInput('');
    setSearchQuery('');
  };

  const expandableProjectIds = useMemo(
    () =>
      sortedProjects
        .filter(
          (project) =>
            (project.subProducts && project.subProducts.length > 0) ||
            Boolean(project.strategicAxis) ||
            Boolean(project.strategicObjective)
        )
        .map((p) => p.id),
    [sortedProjects]
  );

  const allExpanded =
    expandableProjectIds.length > 0 &&
    expandableProjectIds.every((id) => Boolean(expandedProjects[id]));

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedProjects({});
    } else {
      const next: Record<string, boolean> = {};
      expandableProjectIds.forEach((id) => {
        next[id] = true;
      });
      setExpandedProjects(next);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-artifex font-bold tracking-tight">Catálogo de Proyectos</h1>
          <p className="text-muted-foreground">
            Consulte asignaciones presupuestarias, alineación estratégica y sub-productos.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <ProjectsImportDialog
            projects={allProjects}
            areas={initialAreas}
            defaultYear={yearFilter === 'all' ? Number(currentYearStr) : Number(yearFilter) || Number(currentYearStr)}
            yearFilter={yearFilter}
            onImportComplete={refreshProjects}
          />
          <AddProjectForm
            areas={initialAreas}
            onProjectAdd={refreshProjects}
            accountingAccounts={accountingAccounts}
          />
          <Button asChild variant="outline">
            <Link href={exercisesHref}>Ver Ejercicios</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-t-2 border-t-primary/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Presupuesto Total Asignado
            </CardTitle>
            <PiggyBank className="h-5 w-5 text-primary/70" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(
                totalAssignedBudget
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {areaFilter === 'all' ? 'Suma de todos los proyectos' : `Suma para ${areaFilter}`}
            </p>
          </CardContent>
        </Card>
        <Card className="border-t-2 border-t-slate-400/70">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total de Proyectos
            </CardTitle>
            <Briefcase className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{filteredProjects.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {areaFilter === 'all'
                ? 'Número total de proyectos existentes'
                : `Proyectos en ${areaFilter}`}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <CardTitle>Todos los Proyectos</CardTitle>
              <CardDescription>
                Expanda cualquier fila para consultar Eje, Objetivo Estratégico y Sub-Productos.
              </CardDescription>
            </div>
            {expandableProjectIds.length > 0 && (
              <Button variant="outline" size="sm" onClick={toggleExpandAll}>
                {allExpanded ? (
                  <>
                    <ChevronsDownUp className="mr-2 h-4 w-4" />
                    Contraer todo
                  </>
                ) : (
                  <>
                    <ChevronsUpDown className="mr-2 h-4 w-4" />
                    Expandir todo
                  </>
                )}
              </Button>
            )}
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full pt-4">
            <Select value={yearFilter} onValueChange={handleYearChange}>
              <SelectTrigger className="w-full sm:w-[160px]">
                <SelectValue placeholder="Filtrar por año" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los Años</SelectItem>
                {projectYears.map((year) => (
                  <SelectItem key={year} value={String(year)}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={areaFilter} onValueChange={setAreaFilter}>
              <SelectTrigger className="w-full sm:w-[240px]">
                <SelectValue placeholder="Filtrar por área" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las Áreas</SelectItem>
                {initialAreas.map((area) => (
                  <SelectItem key={area.id} value={area.name}>
                    {area.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="relative flex-grow w-full">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                value={searchInput}
                placeholder="Buscar por proyecto, área, producto IGP o sub-producto..."
                className="pl-8 w-full"
                onChange={(e) => handleSearchChange(e.target.value)}
              />
            </div>
            {filtersAreActive && (
              <Button variant="ghost" onClick={resetFilters}>
                <FilterX className="mr-2 h-4 w-4" />
                Limpiar
              </Button>
            )}
            <CopyButton textToCopy={textToCopy} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[46px]" />
                  <TableHead>
                    <SortableHeader column="name" label="Proyecto" />
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    <SortableHeader column="area" label="Área" />
                  </TableHead>
                  <TableHead className="hidden lg:table-cell">
                    <SortableHeader column="igpProduct" label="Clasificación IGP / Programa" />
                  </TableHead>
                  <TableHead className="text-right">
                    <SortableHeader column="assignedAmount" label="Monto Asignado" className="justify-end" />
                  </TableHead>
                  <TableHead className="text-right w-[90px]">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedProjects.map((project) => {
                  const hasExpandableDetails =
                    (project.subProducts && project.subProducts.length > 0) ||
                    Boolean(project.strategicAxis) ||
                    Boolean(project.strategicObjective);

                  return (
                    <Fragment key={project.id}>
                      <TableRow className="even:bg-muted/20 hover:bg-muted/40 transition-colors">
                        <TableCell>
                          {hasExpandableDetails && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleProjectExpansion(project.id)}
                              aria-label="Ver detalles del proyecto"
                            >
                              {expandedProjects[project.id] ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                            </Button>
                          )}
                        </TableCell>
                        <TableCell className="font-medium max-w-[300px]">
                          <div className="line-clamp-2" title={project.name}>
                            {project.name}
                          </div>
                          <div className="text-xs text-muted-foreground md:hidden mt-0.5">
                            {project.area}
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell max-w-[220px] text-muted-foreground">
                          <span className="line-clamp-2" title={project.area}>
                            {project.area}
                          </span>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell max-w-[280px]">
                          <div className="text-sm font-medium line-clamp-1" title={project.igpProduct || 'N/A'}>
                            {project.igpProduct || 'N/A'}
                          </div>
                          <div className="text-xs text-muted-foreground line-clamp-1" title={project.budgetProgram || 'N/A'}>
                            {project.budgetProgram || 'Sin programa asignado'}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-semibold whitespace-nowrap tabular-nums">
                          {project.assignedAmount != null ? (
                            new Intl.NumberFormat('es-DO', {
                              style: 'currency',
                              currency: 'DOP',
                            }).format(project.assignedAmount)
                          ) : (
                            <span className="text-xs font-normal text-muted-foreground">N/A</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <EditProjectForm
                            project={project}
                            areas={initialAreas}
                            onProjectUpdate={refreshProjects}
                            accountingAccounts={accountingAccounts}
                          />
                        </TableCell>
                      </TableRow>
                      {expandedProjects[project.id] && (
                        <TableRow>
                          <TableCell colSpan={6} className="p-0">
                            <div className="p-4 bg-muted/40 space-y-4 border-t">
                              <div className="grid gap-3 md:grid-cols-2 rounded-md border bg-card p-3 text-sm">
                                <div>
                                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                    Eje Estratégico
                                  </span>
                                  <p className="mt-0.5 text-foreground">
                                    {project.strategicAxis || 'No especificado'}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                    Objetivo Estratégico
                                  </span>
                                  <p className="mt-0.5 text-foreground">
                                    {project.strategicObjective || 'No especificado'}
                                  </p>
                                </div>
                              </div>
                              <div>
                                <h4 className="font-semibold text-sm mb-2 pl-1">Sub-Productos</h4>
                                <div className="rounded-md border bg-card">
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
                                        project.subProducts.map((sp) => (
                                          <TableRow key={sp.id}>
                                            <TableCell>{sp.name}</TableCell>
                                            <TableCell className="text-muted-foreground">
                                              {sp.unitOfMeasure || 'N/A'}
                                            </TableCell>
                                            <TableCell className="text-right font-medium tabular-nums">
                                              {sp.annualGoal ?? 'N/A'}
                                            </TableCell>
                                          </TableRow>
                                        ))
                                      ) : (
                                        <TableRow>
                                          <TableCell
                                            colSpan={3}
                                            className="text-center text-muted-foreground py-6"
                                          >
                                            No hay sub-productos registrados para este proyecto.
                                          </TableCell>
                                        </TableRow>
                                      )}
                                    </TableBody>
                                  </Table>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })}
                {sortedProjects.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-44 text-center">
                      <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                        <div className="rounded-full bg-muted p-3">
                          <FolderSearch className="h-6 w-6 text-muted-foreground/70" />
                        </div>
                        <p className="text-sm font-medium text-foreground/80">
                          No se encontraron proyectos
                        </p>
                        <p className="text-xs max-w-xs">
                          Pruebe ajustando el año, el área o el término de búsqueda.
                        </p>
                        {filtersAreActive && (
                          <Button variant="outline" size="sm" onClick={resetFilters} className="mt-1">
                            <FilterX className="mr-2 h-3.5 w-3.5" />
                            Limpiar filtros
                          </Button>
                        )}
                      </div>
                    </TableCell>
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
