
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React, { useEffect, useMemo, useState } from "react";
import { getProjects } from "@/lib/data";
import type { Project } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface GroupedProjectData {
    igpProduct: string;
    budgetProgram: string;
    area: string;
    projectCount: number;
}

interface AreaLoadData {
    igpProduct: string;
    area: string;
    projectCount: number;
    loadPercentage: number;
    projects: string[];
}

interface ProgramData {
    program: string;
    projects: Project[];
    subtotal: number;
}


export default function ExercisesPage() {
    const [allProjects, setAllProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [yearFilter, setYearFilter] = useState<string>('');
    const [isYearFilterInitialized, setIsYearFilterInitialized] = useState(false);

    useEffect(() => {
        async function fetchData() {
            setIsLoading(true);
            const fetchedProjects = await getProjects();
            setAllProjects(fetchedProjects);
            setIsLoading(false);
        }
        fetchData();
    }, []);

    useEffect(() => {
        if (!isYearFilterInitialized && allProjects.length > 0) {
            setYearFilter(new Date().getFullYear().toString());
            setIsYearFilterInitialized(true);
        }
    }, [isYearFilterInitialized, allProjects]);

    const projectYears = useMemo(() => {
        const years = new Set(allProjects.map(p => p.year).filter(y => y != null));
        return Array.from(years).sort((a, b) => b! - a!);
    }, [allProjects]);

    const projects = useMemo(() => {
        if (yearFilter === 'all') return allProjects;
        return allProjects.filter(p => p.year?.toString() === yearFilter);
    }, [allProjects, yearFilter]);

    const groupedData = useMemo(() => {
        if (isLoading) return [];
        
        const groups: Record<string, GroupedProjectData> = {};

        projects.forEach(project => {
            const key = `${project.igpProduct || 'N/A'}-${project.budgetProgram || 'N/A'}-${project.area}`;
            if (!groups[key]) {
                groups[key] = {
                    igpProduct: project.igpProduct || 'N/A',
                    budgetProgram: project.budgetProgram || 'N/A',
                    area: project.area,
                    projectCount: 0
                };
            }
            groups[key].projectCount++;
        });

        return Object.values(groups).sort((a, b) => {
            if (a.igpProduct < b.igpProduct) return -1;
            if (a.igpProduct > b.igpProduct) return 1;
            if (a.budgetProgram < b.budgetProgram) return -1;
            if (a.budgetProgram > b.budgetProgram) return 1;
            return a.area.localeCompare(b.area);
        });

    }, [projects, isLoading]);

    const areaLoadData = useMemo(() => {
        if (isLoading) return [];

        const igpProductTotals: Record<string, number> = {};
        projects.forEach(p => {
            const igpKey = p.igpProduct || 'N/A';
            igpProductTotals[igpKey] = (igpProductTotals[igpKey] || 0) + 1;
        });

        const groups: Record<string, { igpProduct: string; area: string; projectCount: number; projects: string[]; }> = {};

        projects.forEach(project => {
            const key = `${project.igpProduct || 'N/A'}-${project.area}`;
            if (!groups[key]) {
                groups[key] = {
                    igpProduct: project.igpProduct || 'N/A',
                    area: project.area,
                    projectCount: 0,
                    projects: []
                };
            }
            groups[key].projectCount++;
            groups[key].projects.push(project.name);
        });

        return Object.values(groups).map(group => {
            const totalForIgp = igpProductTotals[group.igpProduct] || 1;
            return {
                ...group,
                loadPercentage: (group.projectCount / totalForIgp) * 100
            };
        }).sort((a, b) => {
             if (a.igpProduct < b.igpProduct) return -1;
             if (a.igpProduct > b.igpProduct) return 1;
             return a.area.localeCompare(b.area);
        });

    }, [projects, isLoading]);

    const areaLoadTotals = useMemo(() => {
        const subtotals: Record<string, number> = {};
        let grandTotal = 0;

        areaLoadData.forEach(item => {
            if (!subtotals[item.igpProduct]) {
                subtotals[item.igpProduct] = 0;
            }
            subtotals[item.igpProduct] += item.projectCount;
            grandTotal += item.projectCount;
        });

        return { subtotals, grandTotal };
    }, [areaLoadData]);

    const programData = useMemo((): ProgramData[] => {
        if (isLoading) return [];

        const groups: Record<string, { projects: Project[], subtotal: number }> = {};

        projects.forEach(project => {
            const program = project.budgetProgram || 'N/A';
            if (!groups[program]) {
                groups[program] = { projects: [], subtotal: 0 };
            }
            groups[program].projects.push(project);
            groups[program].subtotal += project.assignedAmount ?? 0;
        });

        return Object.entries(groups)
            .map(([program, { projects, subtotal }]) => ({ 
                program, 
                projects: projects.sort((a, b) => a.name.localeCompare(b.name)),
                subtotal
            }))
            .sort((a, b) => a.program.localeCompare(b.program));

    }, [projects, isLoading]);
    
    const programGrandTotal = useMemo(() => {
        return programData.reduce((acc, curr) => acc + curr.subtotal, 0);
    }, [programData]);

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Ejercicios Presupuestarios</h1>
                    <p className="text-muted-foreground">
                        Gestione los ejercicios presupuestarios anuales.
                    </p>
                </div>
                 <div className="flex items-center gap-4">
                    <Select value={yearFilter} onValueChange={setYearFilter} disabled={!isYearFilterInitialized}>
                        <SelectTrigger className="w-full sm:w-[180px]">
                            <SelectValue placeholder="Filtrar por año" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los Años</SelectItem>
                            {projectYears.map(year => <SelectItem key={year} value={String(year)}>{year}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Button asChild variant="outline">
                        <Link href="/projects">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Volver a Proyectos
                        </Link>
                    </Button>
                </div>
            </div>

             <Tabs defaultValue="annual">
                <TabsList className="grid grid-cols-3">
                    <TabsTrigger value="annual">Resumen por Clasificación</TabsTrigger>
                    <TabsTrigger value="areaLoad">Carga por Área</TabsTrigger>
                    <TabsTrigger value="programSummary">Resumen por Programa</TabsTrigger>
                </TabsList>
                <TabsContent value="annual" className="mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Agrupación de Proyectos</CardTitle>
                            <CardDescription>
                               Resumen de proyectos agrupados por Producto IGP, Programa Presupuestario y Área Responsable.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Producto IGP</TableHead>
                                        <TableHead>Programa Presupuestario</TableHead>
                                        <TableHead>Área Responsable</TableHead>
                                        <TableHead className="text-center">Cantidad de Proyectos</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {isLoading ? (
                                        [...Array(5)].map((_, i) => (
                                            <TableRow key={i}>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-[50px] mx-auto" /></TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        groupedData.map((item, index) => {
                                            const showIgpProduct = index === 0 || groupedData[index - 1].igpProduct !== item.igpProduct;
                                            return (
                                                <TableRow key={index}>
                                                    <TableCell className={cn(showIgpProduct ? 'font-semibold' : '', 'align-top')}>
                                                        {showIgpProduct ? item.igpProduct : ''}
                                                    </TableCell>
                                                    <TableCell className="align-top">{item.budgetProgram}</TableCell>
                                                    <TableCell className="align-top">{item.area}</TableCell>
                                                    <TableCell className="text-center font-medium align-top">{item.projectCount}</TableCell>
                                                </TableRow>
                                            );
                                        })
                                    )}
                                     {!isLoading && groupedData.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-24 text-center">
                                                No hay datos para mostrar.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
                 <TabsContent value="areaLoad" className="mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Análisis de Carga de Proyectos por Área</CardTitle>
                            <CardDescription>
                                Distribución porcentual de la carga de proyectos para cada área según el Producto IGP.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Producto IGP</TableHead>
                                        <TableHead>Área Responsable</TableHead>
                                        <TableHead className="text-center">Cantidad de Proyectos</TableHead>
                                        <TableHead className="w-[200px]">% Carga</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {isLoading ? (
                                         [...Array(5)].map((_, i) => (
                                            <TableRow key={i}>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-[50px] mx-auto" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        areaLoadData.map((item, index) => {
                                            const showIgpProduct = index === 0 || areaLoadData[index - 1].igpProduct !== item.igpProduct;
                                            const showSubtotal = index < areaLoadData.length - 1 && areaLoadData[index + 1].igpProduct !== item.igpProduct;
                                            
                                            return (
                                                <React.Fragment key={`${item.igpProduct}-${item.area}`}>
                                                    <TableRow>
                                                        <TableCell className={cn(showIgpProduct ? 'font-semibold' : '', 'align-top')}>
                                                            {showIgpProduct ? item.igpProduct : ''}
                                                        </TableCell>
                                                        <TableCell>{item.area}</TableCell>
                                                        <TableCell className="text-center font-medium">
                                                            <Dialog>
                                                                <DialogTrigger asChild>
                                                                    <Button variant="link" className="font-medium p-0 h-auto">{item.projectCount}</Button>
                                                                </DialogTrigger>
                                                                <DialogContent>
                                                                    <DialogHeader>
                                                                        <DialogTitle>Proyectos para {item.area}</DialogTitle>
                                                                        <CardDescription>{item.igpProduct}</CardDescription>
                                                                    </DialogHeader>
                                                                    <ul className="list-disc pl-5 mt-4 max-h-80 overflow-y-auto">
                                                                        {item.projects.map((p, i) => <li key={i} className="mb-1">{p}</li>)}
                                                                    </ul>
                                                                </DialogContent>
                                                            </Dialog>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <Progress value={item.loadPercentage} className="w-2/3" />
                                                                <span className="text-xs font-medium">{item.loadPercentage.toFixed(2)}%</span>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                    {showSubtotal && (
                                                        <TableRow className="bg-muted hover:bg-muted font-bold">
                                                            <TableCell colSpan={2} className="text-right">Subtotal</TableCell>
                                                            <TableCell className="text-center">{areaLoadTotals.subtotals[item.igpProduct]}</TableCell>
                                                            <TableCell></TableCell>
                                                        </TableRow>
                                                    )}
                                                     {index === areaLoadData.length - 1 && (
                                                        <TableRow className="bg-muted hover:bg-muted font-bold">
                                                            <TableCell colSpan={2} className="text-right">Subtotal</TableCell>
                                                            <TableCell className="text-center">{areaLoadTotals.subtotals[item.igpProduct]}</TableCell>
                                                            <TableCell></TableCell>
                                                        </TableRow>
                                                    )}
                                                </React.Fragment>
                                            )
                                        })
                                    )}
                                    {!isLoading && areaLoadData.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-24 text-center">
                                                No hay datos para mostrar.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                                 <TableFooter>
                                    <TableRow className="font-bold text-base">
                                        <TableCell colSpan={2} className="text-right">Total General de Proyectos</TableCell>
                                        <TableCell className="text-center">{areaLoadTotals.grandTotal}</TableCell>
                                        <TableCell></TableCell>
                                    </TableRow>
                                </TableFooter>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="programSummary" className="mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Resumen por Programa Presupuestario</CardTitle>
                            <CardDescription>
                               Proyectos agrupados por su programa presupuestario.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Programa Presupuestario</TableHead>
                                        <TableHead>Proyecto</TableHead>
                                        <TableHead>Área Responsable</TableHead>
                                        <TableHead className="text-right">Presupuesto</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {isLoading ? (
                                        [...Array(5)].map((_, i) => (
                                            <TableRow key={i}>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-[100px] ml-auto" /></TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        programData.map(({ program, projects: programProjects, subtotal }) => (
                                            <React.Fragment key={program}>
                                                {programProjects.map((project, projectIndex) => (
                                                    <TableRow key={project.id}>
                                                        <TableCell className={cn(projectIndex === 0 ? 'font-semibold' : '', 'align-top')}>
                                                            {projectIndex === 0 ? program : ''}
                                                        </TableCell>
                                                        <TableCell>{project.name}</TableCell>
                                                        <TableCell>{project.area}</TableCell>
                                                        <TableCell className="text-right font-medium">
                                                            {project.assignedAmount != null ? new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(project.assignedAmount) : 'N/A'}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                                <TableRow className="bg-muted hover:bg-muted font-bold">
                                                    <TableCell colSpan={3} className="text-right">Subtotal</TableCell>
                                                    <TableCell className="text-right font-bold">
                                                        {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(subtotal)}
                                                    </TableCell>
                                                </TableRow>
                                            </React.Fragment>
                                        ))
                                    )}
                                     {!isLoading && programData.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-24 text-center">
                                                No hay datos para mostrar.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                                <TableFooter>
                                    <TableRow className="font-bold text-base">
                                        <TableCell colSpan={3} className="text-right">Total General</TableCell>
                                        <TableCell className="text-right font-bold">
                                            {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(programGrandTotal)}
                                        </TableCell>
                                    </TableRow>
                                </TableFooter>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
