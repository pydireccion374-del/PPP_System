
'use client';

import { useEffect, useState, Fragment, useMemo } from 'react';
import { getProjects, getAreas } from '@/lib/data';
import type { Project, SubProduct, AreaDetails } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Briefcase, Percent, CheckCircle, Play, Calendar, AlertTriangle, PauseCircle, ChevronDown, ChevronRight, CalendarPlus, Search } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDebouncedCallback } from 'use-debounce';

interface QuarterlyData {
    programmed: number;
    executed: number;
    status: 'Completado' | 'En Ejecución' | 'Planificado' | 'Retrasado' | 'Sin Avance';
}

type MonitoringData = Record<string, Record<number, QuarterlyData>>;


export default function PoaMonitoringPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [areas, setAreas] = useState<AreaDetails[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({});
    const [monitoringData, setMonitoringData] = useState<MonitoringData>({});
    const [searchQuery, setSearchQuery] = useState('');
    const [areaFilter, setAreaFilter] = useState('all');

    const handleDebouncedSearch = useDebouncedCallback((value: string) => {
        setSearchQuery(value);
    }, 300);

    useEffect(() => {
        async function fetchData() {
            setIsLoading(true);
            const [fetchedProjects, fetchedAreas] = await Promise.all([
                getProjects(),
                getAreas()
            ]);
            setProjects(fetchedProjects);
            setAreas(fetchedAreas);

            // Initialize monitoring data
            const initialData: MonitoringData = {};
            fetchedProjects.forEach(project => {
                const products = (project.subProducts && project.subProducts.length > 0 && project.subProducts.some(sp => sp.name !== 'N/A'))
                    ? project.subProducts.filter(sp => sp.name !== 'N/A')
                    : [{ id: 'default', name: 'N/A' } as SubProduct];
                
                products.forEach(sp => {
                    const key = `${project.id}-${sp.id}`;
                    initialData[key] = {
                        1: { programmed: 0, executed: 0, status: 'Sin Avance' },
                        2: { programmed: 0, executed: 0, status: 'Sin Avance' },
                        3: { programmed: 0, executed: 0, status: 'Sin Avance' },
                        4: { programmed: 0, executed: 0, status: 'Sin Avance' },
                    };
                });
            });
            setMonitoringData(initialData);

            setIsLoading(false);
        }
        fetchData();
    }, []);

    const filteredProjects = useMemo(() => {
        return projects.filter(project => {
            const areaMatch = areaFilter === 'all' || project.area === areaFilter;
            const searchMatch = !searchQuery ||
                project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                project.subProducts?.some(sp => sp.name.toLowerCase().includes(searchQuery.toLowerCase()));
            return areaMatch && searchMatch;
        });
    }, [projects, areaFilter, searchQuery]);


    const handleMonitoringDataChange = (
        projectId: string, 
        subProductId: string, 
        quarter: number, 
        field: keyof QuarterlyData, 
        value: string | number
    ) => {
        const key = `${projectId}-${subProductId}`;
        setMonitoringData(prev => ({
            ...prev,
            [key]: {
                ...prev[key],
                [quarter]: {
                    ...prev[key]?.[quarter],
                    [field]: value
                }
            }
        }));
    }

    const toggleProjectExpansion = (projectId: string) => {
        setExpandedProjects(prev => ({ ...prev, [projectId]: !prev[projectId] }));
    };

    const totalProjects = filteredProjects.length;
    const overallProgress = 0; // Placeholder
    const completedProjects = 0; // Placeholder
    const inProgressProjects = 0; // Placeholder
    const plannedProjects = filteredProjects.length; // Placeholder
    const delayedProjects = 0; // Placeholder
    const noProgressProjects = 0; // Placeholder

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-10 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                    {[...Array(7)].map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
                </div>
                <Skeleton className="h-96 w-full" />
            </div>
        );
    }

    const renderQuarterTable = (quarter: number) => (
        <Card>
            <CardContent className="pt-6">
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[20%]">Proyecto</TableHead>
                            <TableHead className="w-[20%]">Sub-Producto</TableHead>
                            <TableHead>Unidad de Medida</TableHead>
                            <TableHead className="text-center">Meta Anual</TableHead>
                            <TableHead className="text-center">Metas Programadas</TableHead>
                            <TableHead className="text-center">Metas Ejecutadas</TableHead>
                            <TableHead className="text-center">% Ejecución</TableHead>
                            <TableHead>Estado</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredProjects.map(project => {
                            const subProducts = (project.subProducts && project.subProducts.length > 0 && project.subProducts.some(sp => sp.name !== 'N/A'))
                                ? project.subProducts.filter(sp => sp.name !== 'N/A')
                                : [{ id: 'default', name: 'N/A' } as SubProduct];
                            
                            return subProducts.map((sp, index) => {
                                const key = `${project.id}-${sp.id}`;
                                const data = monitoringData[key]?.[quarter] || { programmed: 0, executed: 0, status: 'Sin Avance' };
                                const executionPercentage = data.programmed > 0 ? ((data.executed / data.programmed) * 100).toFixed(0) : 0;
                                
                                return (
                                <TableRow key={`${project.id}-${sp.id}`}>
                                    {index === 0 && <TableCell rowSpan={subProducts.length} className="align-top font-medium">{project.name}</TableCell>}
                                    <TableCell>{sp.name || 'N/A'}</TableCell>
                                    <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                                    <TableCell className="text-center">{sp.annualGoal || 'N/A'}</TableCell>
                                    <TableCell>
                                        <Input
                                          type="number"
                                          value={data.programmed}
                                          onChange={(e) => handleMonitoringDataChange(project.id, sp.id, quarter, 'programmed', Number(e.target.value))}
                                          className="w-20 text-center mx-auto"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            type="number"
                                            value={data.executed}
                                            onChange={(e) => handleMonitoringDataChange(project.id, sp.id, quarter, 'executed', Number(e.target.value))}
                                            className="w-20 text-center mx-auto"
                                        />
                                    </TableCell>
                                    <TableCell className="text-center">{executionPercentage}%</TableCell>
                                    <TableCell>
                                        <Select
                                            value={data.status}
                                            onValueChange={(value) => handleMonitoringDataChange(project.id, sp.id, quarter, 'status', value)}
                                        >
                                            <SelectTrigger className="w-[140px]">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Sin Avance">Sin Avance</SelectItem>
                                                <SelectItem value="Planificado">Planificado</SelectItem>
                                                <SelectItem value="En Ejecución">En Ejecución</SelectItem>
                                                <SelectItem value="Completado">Completado</SelectItem>
                                                <SelectItem value="Retrasado">Retrasado</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                </TableRow>
                            )})
                        })}
                         {filteredProjects.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center h-24">No hay proyectos para mostrar.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )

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
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full">
                <Select value={areaFilter} onValueChange={setAreaFilter}>
                    <SelectTrigger className="w-full sm:w-[240px]">
                        <SelectValue placeholder="Filtrar por área" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todas las Áreas</SelectItem>
                        {areas.map(area => <SelectItem key={area.id} value={area.name}>{area.name}</SelectItem>)}
                    </SelectContent>
                </Select>
                <div className="relative flex-grow w-full">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Buscar por proyecto o subproducto..."
                        className="pl-8 w-full"
                        onChange={(e) => handleDebouncedSearch(e.target.value)}
                    />
                </div>
            </div>


            <Card>
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle>Detalles del Monitoreo</CardTitle>
                            <CardDescription>Más detalles y gráficos sobre el progreso del POA.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                     <Tabs defaultValue="progress">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="progress">Progreso General</TabsTrigger>
                            <TabsTrigger value="programming">Programación Trimestral</TabsTrigger>
                        </TabsList>
                        <TabsContent value="progress" className="mt-4">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[50px]"></TableHead>
                                        <TableHead>Proyecto</TableHead>
                                        <TableHead className="text-right">% Avance</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredProjects.map(project => (
                                        <Fragment key={project.id}>
                                            <TableRow>
                                                <TableCell>
                                                    {project.subProducts && project.subProducts.length > 0 && project.subProducts.some(sp => sp.name !== 'N/A') && (
                                                        <Button variant="ghost" size="icon" onClick={() => toggleProjectExpansion(project.id)}>
                                                            {expandedProjects[project.id] ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                                        </Button>
                                                    )}
                                                </TableCell>
                                                <TableCell className="font-medium">{project.name}</TableCell>
                                                <TableCell className="text-right">0%</TableCell>
                                            </TableRow>
                                            {expandedProjects[project.id] && project.subProducts && project.subProducts.length > 0 && project.subProducts.some(sp => sp.name !== 'N/A') && (
                                                <TableRow>
                                                    <TableCell colSpan={3} className="p-0">
                                                        <div className="p-4 bg-muted/50">
                                                            <Table>
                                                                <TableHeader>
                                                                    <TableRow>
                                                                        <TableHead>Sub-Producto</TableHead>
                                                                        <TableHead>Meta Anual</TableHead>
                                                                        <TableHead>Unidad de Medida</TableHead>
                                                                        <TableHead className="text-right">% Avance</TableHead>
                                                                    </TableRow>
                                                                </TableHeader>
                                                                <TableBody>
                                                                    {project.subProducts.map((sp, index) => (
                                                                        sp.name !== 'N/A' &&
                                                                        <TableRow key={index}>
                                                                            <TableCell>{sp.name || 'N/A'}</TableCell>
                                                                            <TableCell>{sp.annualGoal || 'N/A'}</TableCell>
                                                                            <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                                                                            <TableCell className="text-right">0%</TableCell>
                                                                        </TableRow>
                                                                    ))}
                                                                </TableBody>
                                                            </Table>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </Fragment>
                                    ))}
                                    {filteredProjects.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center h-24">No se encontraron proyectos.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TabsContent>
                        <TabsContent value="programming" className="mt-4">
                             <Tabs defaultValue="q1" className="w-full">
                                <TabsList className="grid w-full grid-cols-4">
                                    <TabsTrigger value="q1">Trimestre 1</TabsTrigger>
                                    <TabsTrigger value="q2">Trimestre 2</TabsTrigger>
                                    <TabsTrigger value="q3">Trimestre 3</TabsTrigger>
                                    <TabsTrigger value="q4">Trimestre 4</TabsTrigger>
                                </TabsList>
                                <TabsContent value="q1" className="mt-4">
                                    {renderQuarterTable(1)}
                                </TabsContent>
                                <TabsContent value="q2" className="mt-4">
                                    {renderQuarterTable(2)}
                                </TabsContent>
                                <TabsContent value="q3" className="mt-4">
                                    {renderQuarterTable(3)}
                                </TabsContent>
                                <TabsContent value="q4" className="mt-4">
                                    {renderQuarterTable(4)}
                                </TabsContent>
                            </Tabs>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}

