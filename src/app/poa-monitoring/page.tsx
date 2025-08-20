
'use client';

import { useEffect, useState, Fragment, useMemo } from 'react';
import { getProjects, getAreas } from '@/lib/data';
import type { Project, SubProduct, AreaDetails } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Briefcase, Percent, CheckCircle, Play, Calendar, AlertTriangle, PauseCircle, ChevronDown, ChevronRight, CalendarPlus, Search, FilterX } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDebouncedCallback } from 'use-debounce';
import Link from 'next/link';

interface QuarterlyData {
    programmed: number;
    executed: number;
    status: 'Completado' | 'En Ejecución' | 'Planificado' | 'Retrasado' | 'Sin Avance';
}

type MonitoringData = Record<string, Record<number, QuarterlyData>>;

const q1Data: Record<string, Partial<QuarterlyData>> = {
    'Accesibilidad Física de la Sede Central/1ra Fase para Accesibilidad Física de la Sede Central': { programmed: 0.5, executed: 0.5, status: 'Completado' },
    'Actividades artística, culturales,  musicales y educativas, para los dominicanas y dominicanos residente en el exterior/Programacion de Acitividades Oficina Boston': { programmed: 20, executed: 20, status: 'Completado' },
    'Actividades artística, culturales,  musicales y educativas, para los dominicanas y dominicanos residente en el exterior/Programacion de Acitividades Oficina N.Y.': { programmed: 5, executed: 5, status: 'Completado' },
    'Actividades artística, culturales,  musicales y educativas, para los dominicanas y dominicanos residente en el exterior/Programacion de Acitividades Oficina NJ': { programmed: 5, executed: 5, status: 'Completado' },
    'Actividades Culturales Plaza de la Cultura/Cursos talleres y actividades recreativas': { programmed: 800, executed: 750, status: 'En Ejecución' },
    'Actualización del portal virtual del patrimonio cultural dominicano, declarado y declarable/N/A': { programmed: 4, executed: 4, status: 'Completado' },
    'Análisis de la recaudación de ITBIS e IRS por parte del Estado dominicano en el rubro de las industrias culturales/N/A': { programmed: 1, executed: 1, status: 'Completado' },
    'Apertura de extensiones en Puerto Rico, Miami y Madrid/Calendarios de programas académicos,  programa culturales y programas comunitarios para los dominicanos y dominicanas radicados en esos condados': { programmed: 3, executed: 3, status: 'Completado' },
    'Apertura de un nuevo Taller de Dibujo Artesanal/N/A': { programmed: 1, executed: 0, status: 'Planificado' },
    'Armonía y valores (Taller La Décima en mi Barrio)/Talleres de escritura creativa': { programmed: 300, executed: 300, status: 'Completado' },
    'Aulas de Cultura y Ciudadanía/El Folklore en las escuelas': { programmed: 250, executed: 250, status: 'Completado' },
    'Aulas de Cultura y Ciudadanía/Recreacion de juegos infantiles tradicionales en escuelas': { programmed: 0, executed: 0, status: 'Sin Avance' },
    'Aulas de Cultura y Ciudadanía/Taller de escritura: guión de Cine': { programmed: 0, executed: 0, status: 'Sin Avance' },
    'Autodiágnostico CAF y Plan de Mejora Modelo CAF 2025/Cantidad de informes de autodiagnostico CAF realizado': { programmed: 1, executed: 1, status: 'Completado' },
    'Autodiágnostico CAF y Plan de Mejora Modelo CAF 2025/Porcentaje de plan de mejora institucional 2025 elaborado': { programmed: 1, executed: 1, status: 'Completado' },
    'Bazares Temáticos Artesanales/N/A': { programmed: 1, executed: 1, status: 'Completado' },
    'Calle Cultura/Activaciones artísticas y culturales itinerantes en espacios públicos': { programmed: 1, executed: 1, status: 'Completado' },
    'Capacitación de Guías Locales para la difusión y promoción de la Guía de los Primeros Ingenios de América/Guías locales': { programmed: 15, executed: 15, status: 'Completado' },
    'Celebración de actividades conmemorativas en el Panteón de la Patria/N/A': { programmed: 3, executed: 3, status: 'Completado' },
    'Celebración de la Semana de Calidad/N/A': { programmed: 0, executed: 0, status: 'Planificado' },
    'Celebración del congreso internacional por una cultura de integridad/Celebración del congreso internacional por una cultura de integridad: Gestión de conflicto de conflicto de interés': { programmed: 1, executed: 1, status: 'Completado' },
    'Celebración del congreso internacional por una cultura de integridad/Celebración del Pre-Congreso internacional por una cultura de integridad: Gestión de conflicto de conflicto de interés': { programmed: 1, executed: 1, status: 'Completado' },
    'Celebración del Día Mundial del Libro (23 de abril)/N/A': { programmed: 50, executed: 50, status: 'Completado' },
    'Celebración del Día Nacional del Larimar/Actividad Celebración del Día Nacional del Larimar': { programmed: 1, executed: 1, status: 'Completado' },
    'Celebración del Día Nacional del Larimar/Curso taller sobre diseño y técnicas del larimar': { programmed: 40, executed: 0, status: 'Planificado' },
    'Celebraciones para la valorización transmisión y promoción del Patrimonio Cultural Inmaterial Dominicano/N/A': { programmed: 2, executed: 1, status: 'En Ejecución' },
    'Censo Nacional de Animadores Socioculturales/Base de datos sobre animadores socioculturales': { programmed: 1, executed: 0.5, status: 'En Ejecución' },
    'Ciclo de cine dominicano/Exhibicion de producciones de cine dominicano': { programmed: 100, executed: 0, status: 'Planificado' },
    'Ciclo folklorico dominicano en el exterior/Actividades sobre el patrimonio cultural dominicano': { programmed: 100, executed: 0, status: 'Planificado' },
    'Circuito Artesanal/N/A': { programmed: 300, executed: 0, status: 'Planificado' },
    'Compras Verdes/Creación de procedimientos': { programmed: 5, executed: 5, status: 'Completado' },
    'Congreso Nacional de Animación Sociocultural "Rafael Ernesto Rosario"/Conferencias exposiciones talleres visitas a comunidades y actividades artisticas': { programmed: 80, executed: 0, status: 'Planificado' },
    'Congreso Nacional de Talleres y Grupos Literarios/Conferencias y talleres literarios': { programmed: 150, executed: 150, status: 'Completado' },
    'Conservación del inmueble y muebles del Panteón de la Patria/N/A': { programmed: 1, executed: 1, status: 'Completado' },
    'Conservación y rescate de la Alcantarilla de Ovando, Ciudad Colonial. ETAPA 1 y ETAPA 2/Ejecutar el desescombrado y apuntalamiento de madera provisional de la Alcantarilla de Ovando. Etapa 1 & Etapa 2 incluye la restauración y reforzamiento)': { programmed: 2, executed: 1, status: 'En Ejecución' },
    'Contrapartida campaña por la Integridad de DIGEIG/N/A': { programmed: 12, executed: 3, status: 'En Ejecución' },
    'Conversatorio y Exposición Artistica “Nuestro Patrimonio Material e Inmaterial”/N/A': { programmed: 100, executed: 100, status: 'Completado' },
    'Conversatorio: "Raíces Vivas: La Importancia del Patrimonio Cultural en la Educación" patrimonio cultural inmaterial/N/A': { programmed: 150, executed: 150, status: 'Completado' },
};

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

            const initialData: MonitoringData = {};
            fetchedProjects.forEach(project => {
                const products = (project.subProducts && project.subProducts.length > 0)
                    ? project.subProducts
                    : [{ id: 'default', name: 'N/A' } as SubProduct];
                
                products.forEach(sp => {
                    const key = `${project.id}-${sp.id}`;
                    const q1Key = `${project.name}/${sp.name}`;
                    const q1Entry = q1Data[q1Key] || {};

                    initialData[key] = {
                        1: { programmed: 0, executed: 0, status: 'Sin Avance', ...q1Entry },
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

    const projectProgressData = useMemo(() => {
        return filteredProjects.map(project => {
            const subProducts = (project.subProducts && project.subProducts.length > 0)
                ? project.subProducts
                : [{ id: 'default', name: 'N/A' } as SubProduct];

            const subProductProgress = subProducts.map(sp => {
                const key = `${project.id}-${sp.id}`;
                const data = monitoringData[key];
                if (!data) return { id: sp.id, name: sp.name, progress: 0, status: 'Sin Avance' as QuarterlyData['status'] };

                const totalExecuted = Object.values(data).reduce((sum, q) => sum + Number(q.executed), 0);
                const annualGoal = sp.annualGoal || 0;
                
                const progress = annualGoal > 0 ? ((totalExecuted / annualGoal) * 100) : 0;
                
                let latestStatus: QuarterlyData['status'] = 'Sin Avance';
                for (let q = 4; q >= 1; q--) {
                    const quarterStatus = data[q]?.status;
                    if (quarterStatus && quarterStatus !== 'Sin Avance') {
                        latestStatus = quarterStatus;
                        break;
                    }
                }

                return { id: sp.id, name: sp.name, progress, status: latestStatus };
            });

            const totalProgress = subProductProgress.reduce((sum, sp) => sum + sp.progress, 0);
            const averageProgress = subProductProgress.length > 0 ? totalProgress / subProductProgress.length : 0;
            
            let projectStatus: QuarterlyData['status'] = 'Sin Avance';
            if (subProductProgress.some(p => p.status === 'Retrasado')) projectStatus = 'Retrasado';
            else if (subProductProgress.some(p => p.status === 'En Ejecución')) projectStatus = 'En Ejecución';
            else if (subProductProgress.every(p => p.status === 'Completado')) projectStatus = 'Completado';
            else if (subProductProgress.some(p => p.status === 'Planificado')) projectStatus = 'Planificado';


            return {
                ...project,
                progress: averageProgress,
                status: projectStatus,
                subProductProgress,
            };
        });
    }, [filteredProjects, monitoringData]);

    const summaryStats = useMemo(() => {
        const stats = {
            totalProjects: projectProgressData.length,
            completedProjects: 0,
            inProgressProjects: 0,
            plannedProjects: 0,
            delayedProjects: 0,
            noProgressProjects: 0,
            overallProgress: 0,
        };

        if (projectProgressData.length === 0) return stats;

        projectProgressData.forEach(p => {
            switch (p.status) {
                case 'Completado': stats.completedProjects++; break;
                case 'En Ejecución': stats.inProgressProjects++; break;
                case 'Planificado': stats.plannedProjects++; break;
                case 'Retrasado': stats.delayedProjects++; break;
                case 'Sin Avance': stats.noProgressProjects++; break;
            }
        });
        
        const totalProgressSum = projectProgressData.reduce((sum, p) => sum + p.progress, 0);
        stats.overallProgress = projectProgressData.length > 0 ? totalProgressSum / projectProgressData.length : 0;

        if (stats.inProgressProjects === 0 && stats.plannedProjects > 0) {
            stats.plannedProjects += stats.noProgressProjects;
            stats.noProgressProjects = 0;
        }


        return stats;
    }, [projectProgressData]);
    
    const filtersAreActive = areaFilter !== 'all' || searchQuery !== '';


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
                             const subProducts = (project.subProducts && project.subProducts.length > 0)
                                ? project.subProducts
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
                        <div className="text-2xl font-bold">{summaryStats.totalProjects}</div>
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
                        <div className="text-2xl font-bold">{summaryStats.overallProgress.toFixed(0)}%</div>
                        <p className="text-xs text-muted-foreground mb-2">
                            Porcentaje de completitud de los proyectos.
                        </p>
                        <Progress value={summaryStats.overallProgress} />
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
                        <div className="text-2xl font-bold text-green-500">{summaryStats.completedProjects}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">En Ejecución</CardTitle>
                        <Play className="h-6 w-6 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-500">{summaryStats.inProgressProjects}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Planificados</CardTitle>
                        <Calendar className="h-6 w-6 text-gray-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-500">{summaryStats.plannedProjects}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Retrasados</CardTitle>
                        <AlertTriangle className="h-6 w-6 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-500">{summaryStats.delayedProjects}</div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Sin Avances</CardTitle>
                        <PauseCircle className="h-6 w-6 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-500">{summaryStats.noProgressProjects}</div>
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
                        {filtersAreActive && (
                            <Button asChild variant="outline" size="sm" onClick={() => { setAreaFilter('all'); setSearchQuery(''); (document.querySelector('input[type="search"]') as HTMLInputElement).value = ''; }}>
                                <Link href="/poa-monitoring" scroll={false}>
                                    <FilterX className="mr-2 h-4 w-4" />
                                    Borrar Filtros
                                </Link>
                            </Button>
                        )}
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
                                    {projectProgressData.map(project => (
                                        <Fragment key={project.id}>
                                            <TableRow>
                                                <TableCell>
                                                    {project.subProducts && project.subProducts.length > 0 && !(project.subProducts.length === 1 && project.subProducts[0].name === 'N/A') && (
                                                        <Button variant="ghost" size="icon" onClick={() => toggleProjectExpansion(project.id)}>
                                                            {expandedProjects[project.id] ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                                        </Button>
                                                    )}
                                                </TableCell>
                                                <TableCell className="font-medium">{project.name}</TableCell>
                                                <TableCell className="text-right">{project.progress.toFixed(0)}%</TableCell>
                                            </TableRow>
                                            {expandedProjects[project.id] && project.subProductProgress && project.subProductProgress.length > 0 && (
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
                                                                    {project.subProducts.map((sp, index) => {
                                                                        const progressInfo = project.subProductProgress.find(p => p.id === sp.id);
                                                                        return (
                                                                            <TableRow key={index}>
                                                                                <TableCell>{sp.name || 'N/A'}</TableCell>
                                                                                <TableCell>{sp.annualGoal || 'N/A'}</TableCell>
                                                                                <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                                                                                <TableCell className="text-right">{progressInfo ? progressInfo.progress.toFixed(0) : 0}%</TableCell>
                                                                            </TableRow>
                                                                        );
                                                                    })}
                                                                </TableBody>
                                                            </Table>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </Fragment>
                                    ))}
                                    {projectProgressData.length === 0 && (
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
