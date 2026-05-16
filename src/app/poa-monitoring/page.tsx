
'use client';

import { useEffect, useState, Fragment, useMemo, useCallback } from 'react';
import { getProjects, getAreas, getPoaMonitoringData, updatePoaMonitoringData } from '@/lib/data';
import type { Project, SubProduct, AreaDetails, PoaMonitoringData, QuarterlyData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Briefcase, Percent, CheckCircle, Play, Calendar, AlertTriangle, PauseCircle, ChevronDown, ChevronRight, Search, FilterX, FileText, ArrowUpDown, Target, ListChecks, Download, Ban, Clock, ChevronUp } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDebouncedCallback } from 'use-debounce';
import { q1Data, q2Data } from '@/lib/poa-data';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

type MonitoringDataState = Record<string, PoaMonitoringData['quarters']>;
type ActiveTab = 'overview' | '1' | '2' | '3' | '4';

type SortConfig = {
  key: 'name' | 'progress';
  direction: 'ascending' | 'descending';
};


export default function PoaMonitoringPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [areas, setAreas] = useState<AreaDetails[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({});
    const [monitoringData, setMonitoringData] = useState<MonitoringDataState>({});
    const [searchQuery, setSearchQuery] = useState('');
    const [areaFilter, setAreaFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'name', direction: 'ascending' });
    const searchParams = useSearchParams();
    const yearFilter = searchParams.get('year') || new Date().getFullYear().toString();
    const currentYear = yearFilter === 'all' ? new Date().getFullYear() : parseInt(yearFilter);
    const [isAreaProgressOpen, setIsAreaProgressOpen] = useState(true);

    const missionAreas = useMemo(() => [
        'Viceministerio de Creatividad y Formación Artística',
        'Viceministerio de Desarrollo e Investigación Cultural',
        'Viceministerio de Identidad Cultural y Ciudadanía',
        'Viceministerio de Industrias Culturales',
        'Viceministerio de Patrimonio Cultural',
        'Viceministerio para la Descentralización y Coordinación Territorial',
        'Comisión Nacional Dominicana para la UNESCO',
        'Dirección de Cultura Dominicana en el Exterior'
    ], []);

    const handleDebouncedSearch = useDebouncedCallback((value: string) => {
        setSearchQuery(value);
    }, 300);

    useEffect(() => {
        async function fetchData() {
            setIsLoading(true);
            const [fetchedProjects, fetchedAreas, fetchedMonitoringData] = await Promise.all([
                getProjects(),
                getAreas(),
                getPoaMonitoringData(currentYear)
            ]);
            
            const projectsForYear = yearFilter === 'all' ? fetchedProjects : fetchedProjects.filter(p => p.year === currentYear);

            setProjects(projectsForYear);
            setAreas(fetchedAreas);

            const initialData: MonitoringDataState = {};
            const monitoringMap = new Map(fetchedMonitoringData.map(d => [`${d.projectId}-${d.subProductId}`, d.quarters]));
            
            projectsForYear.forEach(project => {
                const products = (project.subProducts && project.subProducts.length > 0)
                    ? project.subProducts
                    : [{ id: 'default', name: 'N/A' } as SubProduct];
                
                products.forEach(sp => {
                    const key = `${project.id}-${sp.id}`;
                    if (monitoringMap.has(key)) {
                        initialData[key] = monitoringMap.get(key)!;
                    } else {
                        const q1Key = `${project.name}/${sp.name}`;
                        const q1Entry = q1Data[q1Key] || {};
                        const q2Key = `${project.name}/${sp.name}`;
                        const q2Entry = q2Data[q2Key] || {};

                        initialData[key] = {
                            '1': { programmed: 0, executed: 0, status: 'Sin Ejecución', ...q1Entry },
                            '2': { programmed: 0, executed: 0, status: 'Sin Ejecución', ...q2Entry },
                            '3': { programmed: 0, executed: 0, status: 'Sin Ejecución' },
                            '4': { programmed: 0, executed: 0, status: 'Sin Ejecución' },
                        };
                    }
                });
            });

            setMonitoringData(initialData);
            setIsLoading(false);
        }
        fetchData();
    }, [currentYear, yearFilter]);

    const filteredProjects = useMemo(() => {
        return projects.filter(project => {
            const areaMatch = areaFilter === 'all' || project.area === areaFilter;
            const typeMatch = typeFilter === 'all' ||
                (typeFilter === 'misionales' && missionAreas.includes(project.area)) ||
                (typeFilter === 'transversales' && !missionAreas.includes(project.area));
            const searchMatch = !searchQuery ||
                project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                project.subProducts?.some(sp => sp.name.toLowerCase().includes(searchQuery.toLowerCase()));
            return areaMatch && typeMatch && searchMatch;
        });
    }, [projects, areaFilter, typeFilter, searchQuery, missionAreas]);


    const handleDebouncedMonitoringUpdate = useDebouncedCallback(async (
        projectId: string,
        subProductId: string,
        updatedQuarters: PoaMonitoringData['quarters']
    ) => {
        await updatePoaMonitoringData({
            projectId,
            subProductId,
            year: currentYear,
            quarters: updatedQuarters,
        });
    }, 500);

    const handleMonitoringDataChange = useCallback((
        projectId: string, 
        subProductId: string, 
        quarter: number, 
        field: keyof QuarterlyData, 
        value: string | number
    ) => {
        const key = `${projectId}-${subProductId}`;
        const qStr = quarter.toString() as '1'|'2'|'3'|'4';
        
        setMonitoringData(prev => {
            const currentQuarters = prev[key] || {
                '1': { programmed: 0, executed: 0, status: 'Sin Ejecución', observation: '' },
                '2': { programmed: 0, executed: 0, status: 'Sin Ejecución', observation: '' },
                '3': { programmed: 0, executed: 0, status: 'Sin Ejecución', observation: '' },
                '4': { programmed: 0, executed: 0, status: 'Sin Ejecución', observation: '' }
            };
            
            const updatedQuarters = {
                ...currentQuarters,
                [qStr]: {
                    ...currentQuarters[qStr],
                    [field]: value
                }
            };
            
            const newState = { ...prev, [key]: updatedQuarters };
            handleDebouncedMonitoringUpdate(projectId, subProductId, updatedQuarters);
            return newState;
        });
    }, [handleDebouncedMonitoringUpdate]);


    const toggleProjectExpansion = (projectId: string) => {
        setExpandedProjects(prev => ({ ...prev, [projectId]: !prev[projectId] }));
    };

    const projectProgressData = useMemo(() => {
        return filteredProjects.map(project => {
            const subProducts = project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
    
            const subProductProgress = subProducts.map(sp => {
                const key = `${project.id}-${sp.id}`;
                const data = monitoringData[key];
                if (!data) return { id: sp.id, name: sp.name, progress: 0, status: 'Sin Ejecución' as QuarterlyData['status'], isCountable: false, annualGoal: sp.annualGoal || 0 };
    
                if (activeTab === 'overview') {
                    const totalExecuted = [1, 2, 3, 4].reduce((sum, q) => sum + Number(data[q.toString() as '1'|'2'|'3'|'4']?.executed || 0), 0);
                    const annualGoal = sp.annualGoal || 0;
                    
                    let progress = 0;
                    if (annualGoal > 0) {
                        progress = Math.min(((totalExecuted / annualGoal) * 100), 100);
                    } else if (totalExecuted > 0) {
                        progress = 100;
                    }
                    
                    let latestStatus: QuarterlyData['status'] = 'Sin Ejecución';
                    for (const q of [4, 3, 2, 1]) {
                        const qKey = q.toString() as '1'|'2'|'3'|'4';
                        const quarterStatus = data[qKey]?.status;
                        if (quarterStatus && quarterStatus !== 'Sin Ejecución') {
                            latestStatus = quarterStatus;
                            break;
                        }
                    }
                    return { id: sp.id, name: sp.name, progress, status: latestStatus, isCountable: true, annualGoal };
                } else {
                    const quarterKey = activeTab.toString() as '1' | '2' | '3' | '4';
                    const quarterData = data[quarterKey];
                    
                    const programmed = quarterData?.programmed || 0;
                    const executed = quarterData?.executed || 0;
                    
                    // Only count sub-products with programmed goals for progress calculation
                    const isCountable = programmed > 0;
                    
                    let progress = 0;
                    if (programmed > 0) {
                        progress = Math.min(((executed / programmed) * 100), 100);
                    }
                    // Note: sub-products with programmed=0 but executed>0 are non-programmed
                    // activity — they should NOT count as 100% and not affect the quarter average
    
                    return { id: sp.id, name: sp.name, progress, status: quarterData?.status || 'Sin Ejecución', isCountable, annualGoal: sp.annualGoal || 0 };
                }
            });
    
            // Filter out canceled and postponed sub-products for project-level calculations
            const activeSubProducts = subProductProgress.filter(sp => sp.status !== 'Cancelado' && sp.status !== 'Pospuesto');

            const relevantSubProducts = activeSubProducts.filter(sp => {
                if (activeTab === 'overview') return sp.annualGoal > 0;
                
                const quarterData = monitoringData[`${project.id}-${sp.id}`]?.[activeTab as '1'|'2'|'3'|'4'];
                return quarterData && quarterData.programmed > 0;
            });
    
            const totalProgress = relevantSubProducts.reduce((sum, sp) => sum + sp.progress, 0);
            const averageProgress = Math.min(relevantSubProducts.length > 0 ? totalProgress / relevantSubProducts.length : 0, 100);
            
            let projectStatus: QuarterlyData['status'] = 'Sin Ejecución';

            if (subProductProgress.length > 0 && activeSubProducts.length === 0) {
                const allCanceled = subProductProgress.every(sp => sp.status === 'Cancelado');
                const allPospuesto = subProductProgress.every(sp => sp.status === 'Pospuesto' || sp.status === 'Cancelado');

                if (allCanceled) {
                    projectStatus = 'Cancelado';
                } else if (allPospuesto) {
                    projectStatus = 'Pospuesto';
                }
            } else if (averageProgress >= 100) {
                projectStatus = 'Completado';
            } else if (averageProgress > 0) {
                if (activeSubProducts.some(p => p.status === 'Retrasado')) {
                    projectStatus = 'Retrasado';
                } else {
                    projectStatus = 'En Ejecución';
                }
            } else {
                if (activeSubProducts.some(p => p.status === 'Planificado')) {
                    projectStatus = 'Planificado';
                }
            }
    
            return {
                ...project,
                progress: averageProgress,
                status: projectStatus,
                subProductProgress,
            };
        });
    }, [filteredProjects, monitoringData, activeTab]);
    
    const sortedProjectProgress = useMemo(() => {
        let sortableItems = [...projectProgressData];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [projectProgressData, sortConfig]);

    const requestSort = (key: SortConfig['key']) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const summaryStats = useMemo(() => {
        const stats = {
            totalProjects: 0,
            completedProjects: 0,
            inProgressProjects: 0,
            plannedProjects: 0,
            delayedProjects: 0,
            canceledProjects: 0,
            postponedProjects: 0,
            noProgressProjects: 0,
            overallProgress: 0,
        };
    
        const relevantProjects = projectProgressData.filter(p => {
            if (activeTab === 'overview') return true;
            return p.subProductProgress.some(sp => {
                const quarterData = monitoringData[`${p.id}-${sp.id}`]?.[activeTab as '1'|'2'|'3'|'4'];
                return quarterData && (quarterData.programmed > 0 || quarterData.executed > 0);
            });
        });
    
        if (relevantProjects.length === 0) return stats;
    
        stats.totalProjects = relevantProjects.length;
    
        relevantProjects.forEach(p => {
            switch (p.status) {
                case 'Completado': stats.completedProjects++; break;
                case 'En Ejecución': stats.inProgressProjects++; break;
                case 'Planificado': stats.plannedProjects++; break;
                case 'Retrasado': stats.delayedProjects++; break;
                case 'Cancelado': stats.canceledProjects++; break;
                case 'Pospuesto': stats.postponedProjects++; break;
                case 'Sin Ejecución': stats.noProgressProjects++; break;
            }
        });
        
        const activeProjectsForProgress = relevantProjects.filter(p => p.status !== 'Cancelado' && p.status !== 'Pospuesto');

        if (activeProjectsForProgress.length > 0) {
            const totalProgressSum = activeProjectsForProgress.reduce((sum, p) => sum + p.progress, 0);
            stats.overallProgress = Math.min(totalProgressSum / activeProjectsForProgress.length, 100);
        } else {
            stats.overallProgress = 0;
        }
    
        return stats;
    }, [projectProgressData, activeTab, monitoringData]);
    
    const summaryGoals = useMemo(() => {
    if (isLoading) return { programmed: 0, unprogrammed: 0 };

    let programmedCount = 0;
    let unprogrammedCount = 0;

    filteredProjects.forEach(project => {
        const subProducts = (project.subProducts && project.subProducts.length > 0)
            ? project.subProducts
            : [{ id: 'default', name: 'N/A' } as SubProduct];

        subProducts.forEach(sp => {
            const key = `${project.id}-${sp.id}`;
            const data = monitoringData[key];
            if (!data) return;

            if (activeTab === 'overview') {
                const hasProgramming = (['1','2','3','4'] as const).some(q => (data[q]?.programmed || 0) > 0);
                const hasExecution = (['1','2','3','4'] as const).some(q => (data[q]?.executed || 0) > 0);

                if (hasProgramming) {
                    programmedCount++;
                } else if (hasExecution) {
                    unprogrammedCount++;
                }
            } else {
                const qKey = activeTab as '1' | '2' | '3' | '4';
                const quarterData = data[qKey];
                
                if (quarterData) {
                    if (quarterData.programmed > 0) {
                        programmedCount++;
                    } else if (quarterData.executed > 0) {
                        unprogrammedCount++;
                    }
                }
            }
        });
    });

    return { programmed: programmedCount, unprogrammed: unprogrammedCount };
}, [isLoading, filteredProjects, monitoringData, activeTab]);

    const areaProgressData = useMemo(() => {
        if (isLoading || !projectProgressData.length) return [];

        const projectsByArea: Record<string, typeof projectProgressData> = {};

        projectProgressData.forEach(p => {
            if (!projectsByArea[p.area]) {
                projectsByArea[p.area] = [];
            }
            projectsByArea[p.area].push(p);
        });

        return areas
            .map(areaDetail => {
                const areaName = areaDetail.name;
                const areaProjects = projectsByArea[areaName] || [];

                if (areaProjects.length === 0) {
                    return null;
                }
                
                const activeProjects = areaProjects.filter(p => p.status !== 'Cancelado' && p.status !== 'Pospuesto');
                
                const totalProgress = activeProjects.reduce((sum, p) => sum + p.progress, 0);
                const averageProgress = Math.min(activeProjects.length > 0 ? totalProgress / activeProjects.length : 0, 100);
                
                const totalProjects = areaProjects.length;
                const completedProjects = areaProjects.filter(p => p.status === 'Completado').length;
                const inProgressProjects = areaProjects.filter(p => p.status === 'En Ejecución').length;
                const delayedProjects = areaProjects.filter(p => p.status === 'Retrasado').length;
                const plannedProjects = areaProjects.filter(p => p.status === 'Planificado').length;
                const noProgressProjects = areaProjects.filter(p => p.status === 'Sin Ejecución').length;

                return {
                    name: areaName,
                    progress: averageProgress,
                    totalProjects,
                    completedProjects,
                    inProgressProjects,
                    delayedProjects,
                    plannedProjects,
                    noProgressProjects,
                };
            })
            .filter(area => area !== null)
            .sort((a, b) => (b as any).progress - (a as any).progress);

    }, [projectProgressData, isLoading, areas]);

    const filtersAreActive = areaFilter !== 'all' || searchQuery !== '' || typeFilter !== 'all';

    const handleExport = () => {
        let csvContent = "data:text/csv;charset=utf-8,";
        let headers: string[] = [];
        let rows: string[][] = [];

        if (activeTab === 'overview') {
            headers = ["Proyecto", "Sub-Producto", "Meta Anual", "Unidad de Medida", "% Ejecución"];
            sortedProjectProgress.forEach(project => {
                if (project.subProducts && project.subProducts.length > 0 && !(project.subProducts.length === 1 && project.subProducts[0].name === 'N/A')) {
                    project.subProducts.forEach(sp => {
                        const progressInfo = project.subProductProgress.find(p => p.id === sp.id);
                        rows.push([
                            `"${project.name}"`,
                            `"${sp.name || 'N/A'}"`,
                            `"${sp.annualGoal || 'N/A'}"`,
                            `"${sp.unitOfMeasure || 'N/A'}"`,
                            `"${progressInfo ? progressInfo.progress.toFixed(2) : '0.00'}%"`
                        ]);
                    });
                } else {
                     rows.push([
                        `"${project.name}"`,
                        `"N/A"`,
                        `"${project.subProductProgress[0]?.annualGoal || 'N/A'}"`,
                        `"N/A"`,
                        `"${project.progress.toFixed(2)}%"`
                    ]);
                }
            });
        } else {
            headers = ["Proyecto", "Sub-Producto", "Unidad de Medida", "Meta Anual", "Metas Programadas", "Metas Ejecutadas", "% Ejecución", "Estado"];
            filteredProjects.forEach(project => {
                const subProducts = (project.subProducts && project.subProducts.length > 0)
                    ? project.subProducts
                    : [{ id: 'default', name: 'N/A' } as SubProduct];
                
                subProducts.forEach(sp => {
                    const key = `${project.id}-${sp.id}`;
                    const data = monitoringData[key]?.[activeTab as '1' | '2' | '3' | '4'] || { programmed: 0, executed: 0, status: 'Sin Ejecución' };
                    
                    let executionPercentage: number | string = 'N/A';
                    if (data.programmed > 0) {
                        executionPercentage = (Math.min((data.executed / data.programmed) * 100, 100)).toFixed(2);
                    } else if (data.executed > 0) {
                        executionPercentage = '100.00';
                    }

                    rows.push([
                        `"${project.name}"`,
                        `"${sp.name || 'N/A'}"`,
                        `"${sp.unitOfMeasure || 'N/A'}"`,
                        `"${sp.annualGoal || 'N/A'}"`,
                        `"${data.programmed}"`,
                        `"${data.executed}"`,
                        `"${executionPercentage !== 'N/A' ? `${executionPercentage}%` : 'N/A'}"`,
                        `"${data.status}"`,
                    ]);
                });
            });
        }
        
        csvContent += headers.join(",") + "\r\n";
        rows.forEach(rowArray => {
           let row = rowArray.join(",");
           csvContent += row + "\r\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `monitoreo_poa_${activeTab === 'overview' ? 'general' : `trimestre_${activeTab}`}_${yearFilter}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleAreaExport = () => {
        let csvContent = "data:text/csv;charset=utf-8,";
        const headers = ["Área", "Progreso General", "Total Proyectos", "Completados", "En Ejecución", "Planificados", "Retrasados", "Sin Ejecución"];
        
        csvContent += headers.join(",") + "\r\n";
    
        areaProgressData.forEach(area => {
            if (!area) return;
            const row = [
                `"${area.name}"`,
                `"${area.progress.toFixed(2)}%"`,
                `"${area.totalProjects}"`,
                `"${area.completedProjects}"`,
                `"${area.inProgressProjects}"`,
                `"${area.plannedProjects}"`,
                `"${area.delayedProjects}"`,
                `"${area.noProgressProjects}"`,
            ];
            csvContent += row.join(",") + "\r\n";
        });
    
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `progreso_por_area_${yearFilter === 'all' ? 'todos' : yearFilter}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };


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
    
    const SortableHeader = ({ column, label, className }: { column: SortConfig['key'], label: string, className?: string }) => (
        <Button variant="ghost" onClick={() => requestSort(column)} className={cn("px-1", className)}>
            {label}
            <ArrowUpDown className={cn("ml-2 h-4 w-4", sortConfig.key === column ? 'text-foreground' : 'text-muted-foreground/50')} />
        </Button>
    );

    const renderQuarterTable = (quarter: number) => (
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
                        const qKey = quarter.toString() as '1'|'2'|'3'|'4';
                        const data = monitoringData[key]?.[qKey] || { programmed: 0, executed: 0, status: 'Sin Ejecución' };
                        
                        let executionPercentage: number | string = 'N/A';
                        if (data.programmed > 0) {
                            executionPercentage = (Math.min((data.executed / data.programmed) * 100, 100)).toFixed(2);
                        } else if (data.executed > 0) {
                            executionPercentage = '100.00';
                        }
                        
                        return (
                        <TableRow key={`${project.id}-${sp.id}`}>
                            {index === 0 && <TableCell rowSpan={subProducts.length} className="align-top font-medium">{project.name}</TableCell>}
                            <TableCell>{sp.name || 'N/A'}</TableCell>
                            <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                            <TableCell className="text-center">{sp.annualGoal || 'N/A'}</TableCell>
                            <TableCell>
                                <Input
                                  type="number"
                                  defaultValue={data.programmed}
                                  onChange={(e) => handleMonitoringDataChange(project.id, sp.id, quarter, 'programmed', Number(e.target.value))}
                                  className="w-20 text-center mx-auto"
                                />
                            </TableCell>
                            <TableCell>
                                <Input
                                    type="number"
                                    defaultValue={data.executed}
                                    onChange={(e) => handleMonitoringDataChange(project.id, sp.id, quarter, 'executed', Number(e.target.value))}
                                    className="w-20 text-center mx-auto"
                                />
                            </TableCell>
                            <TableCell className="text-center">{executionPercentage !== 'N/A' ? `${executionPercentage}%` : 'N/A'}</TableCell>
                            <TableCell>
                                <Select
                                    defaultValue={data.status}
                                    onValueChange={(value) => handleMonitoringDataChange(project.id, sp.id, quarter, 'status', value)}
                                >
                                    <SelectTrigger className="w-[140px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Sin Ejecución">Sin Ejecución</SelectItem>
                                        <SelectItem value="Planificado">Planificado</SelectItem>
                                        <SelectItem value="En Ejecución">En Ejecución</SelectItem>
                                        <SelectItem value="Completado">Completado</SelectItem>
                                        <SelectItem value="Retrasado">Retrasado</SelectItem>
                                        <SelectItem value="Cancelado">Cancelado</SelectItem>
                                        <SelectItem value="Pospuesto">Pospuesto</SelectItem>
                                        <SelectItem value="No Reportado">No Reportado</SelectItem>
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
    )

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Monitoreo de POA ({yearFilter === 'all' ? 'Todos los Años' : yearFilter})</h1>
                    <p className="text-muted-foreground">
                        Esta página mostrará el monitoreo del Plan Operativo Anual.
                    </p>
                </div>
                 <div className="flex items-center gap-2">
                    <Button asChild>
                        <Link href={yearFilter === '2026' ? '/poa-monitoring/report-2026' : `/poa-monitoring/report?year=${yearFilter}`}>
                            <FileText className="mr-2 h-4 w-4" />
                            Ver Informe{yearFilter === '2026' ? ' 2026' : ''}
                        </Link>
                    </Button>
                </div>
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
                        <div className="text-2xl font-bold">{summaryStats.overallProgress.toFixed(2)}%</div>
                        <p className="text-xs text-muted-foreground mb-2">
                            {activeTab === 'overview' ? 'Porcentaje de completitud de los proyectos.' : `Completitud del Trimestre ${activeTab}.`}
                        </p>
                        <Progress value={summaryStats.overallProgress} />
                    </CardContent>
                </Card>
            </div>

             <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-7">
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
                        <CardTitle className="text-sm font-medium">Pospuestos</CardTitle>
                        <Clock className="h-6 w-6 text-sky-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-sky-500">{summaryStats.postponedProjects}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Cancelados</CardTitle>
                        <Ban className="h-6 w-6 text-gray-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-400">{summaryStats.canceledProjects}</div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Sin Ejecución</CardTitle>
                        <PauseCircle className="h-6 w-6 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-500">{summaryStats.noProgressProjects}</div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total de Metas Programadas</CardTitle>
                        <Target className="h-6 w-6 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summaryGoals.programmed}</div>
                        <p className="text-xs text-muted-foreground">
                            {activeTab === 'overview' ? 'Total anual de metas con programación.' : `Metas programadas para el Trimestre ${activeTab}.`}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total de Metas No Programadas</CardTitle>
                        <ListChecks className="h-6 w-6 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                         <div className="text-2xl font-bold">{summaryGoals.unprogrammed}</div>
                        <p className="text-xs text-muted-foreground">
                            {activeTab === 'overview' ? 'Metas ejecutadas sin programación anual.' : `Metas ejecutadas sin programación en el Trimestre ${activeTab}.`}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Collapsible open={isAreaProgressOpen} onOpenChange={setIsAreaProgressOpen} className="w-full">
                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <CardTitle>Progreso General por Área</CardTitle>
                                <CardDescription>Comparación del avance promedio de los proyectos activos por cada área, según los filtros aplicados.</CardDescription>
                            </div>
                            <div className="flex items-center flex-shrink-0 gap-2">
                                <Button variant="outline" size="sm" onClick={handleAreaExport}>
                                    <Download className="mr-2 h-4 w-4" />
                                    Exportar
                                </Button>
                                <CollapsibleTrigger asChild>
                                    <Button variant="ghost" size="icon" className="w-9 p-0">
                                        <ChevronUp className="h-4 w-4 transition-transform duration-200" style={{ transform: `rotate(${isAreaProgressOpen ? 0 : -180}deg)` }} />
                                        <span className="sr-only">Contraer</span>
                                    </Button>
                                </CollapsibleTrigger>
                            </div>
                        </div>
                    </CardHeader>
                    <CollapsibleContent>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Área</TableHead>
                                        <TableHead className="text-right w-[200px]">Progreso General</TableHead>
                                        <TableHead className="text-center">Total</TableHead>
                                        <TableHead className="text-center">Completados</TableHead>
                                        <TableHead className="text-center">En Ejecución</TableHead>
                                        <TableHead className="text-center">Planificados</TableHead>
                                        <TableHead className="text-center">Retrasados</TableHead>
                                        <TableHead className="text-center">Sin Avance</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {areaProgressData.map(area => (
                                        <TableRow key={area.name}>
                                            <TableCell className="font-medium">{area.name}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <span>{area.progress.toFixed(2)}%</span>
                                                    <Progress value={area.progress} className="w-20" />
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-center font-bold">{area.totalProjects}</TableCell>
                                            <TableCell className="text-center text-green-500 font-bold">{area.completedProjects}</TableCell>
                                            <TableCell className="text-center text-blue-500 font-bold">{area.inProgressProjects}</TableCell>
                                            <TableCell className="text-center text-gray-500 font-bold">{area.plannedProjects}</TableCell>
                                            <TableCell className="text-center text-orange-500 font-bold">{area.delayedProjects}</TableCell>
                                            <TableCell className="text-center text-red-500 font-bold">{area.noProgressProjects}</TableCell>
                                        </TableRow>
                                    ))}
                                    {areaProgressData.length === 0 && !isLoading && (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center h-24">No hay datos de progreso por área para los filtros seleccionados.</TableCell>
                                        </TableRow>
                                    )}
                                    {isLoading && (
                                        [...Array(5)].map((_, i) => (
                                            <TableRow key={i}>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-6 mx-auto" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-6 mx-auto" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-6 mx-auto" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-6 mx-auto" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-6 mx-auto" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-6 mx-auto" /></TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </CollapsibleContent>
                </Card>
            </Collapsible>
            
            <Card>
                <CardHeader>
                    <CardTitle>Progreso de Proyectos</CardTitle>
                    <CardDescription>Filtre y visualice el progreso anual de cada proyecto y sus sub-productos.</CardDescription>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full pt-4">
                        <Select value={areaFilter} onValueChange={setAreaFilter}>
                            <SelectTrigger className="w-full sm:w-[240px]">
                                <SelectValue placeholder="Filtrar por área" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todas las Áreas</SelectItem>
                                {areas.map(area => <SelectItem key={area.id} value={area.name}>{area.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <Select value={typeFilter} onValueChange={setTypeFilter}>
                            <SelectTrigger className="w-full sm:w-[240px]">
                                <SelectValue placeholder="Filtrar por tipo de área" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos los Tipos</SelectItem>
                                <SelectItem value="misionales">Áreas Misionales</SelectItem>
                                <SelectItem value="transversales">Áreas Transversales</SelectItem>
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
                        {filtersAreActive && (
                            <Button variant="ghost" onClick={() => { setAreaFilter('all'); setTypeFilter('all'); setSearchQuery(''); (document.querySelector('input[type="search"]') as HTMLInputElement).value = ''; }}>
                                <FilterX className="mr-2 h-4 w-4" />
                                Borrar Filtros
                            </Button>
                        )}
                         <Button variant="outline" onClick={handleExport}>
                            <Download className="mr-2 h-4 w-4" />
                            Exportar a CSV
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="overview" value={activeTab} onValueChange={(value) => setActiveTab(value as ActiveTab)}>
                        <TabsList className={cn("w-full grid", "grid-cols-5")}>
                            <TabsTrigger value="overview">General</TabsTrigger>
                            <TabsTrigger value="1">Trimestre 1</TabsTrigger>
                            <TabsTrigger value="2">Trimestre 2</TabsTrigger>
                            <TabsTrigger value="3">Trimestre 3</TabsTrigger>
                            <TabsTrigger value="4">Trimestre 4</TabsTrigger>
                        </TabsList>
                        <TabsContent value="overview" className="mt-4">
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[50px]"></TableHead>
                                        <TableHead>
                                            <SortableHeader column="name" label="Proyecto" />
                                        </TableHead>
                                        <TableHead className="text-right">
                                             <SortableHeader column="progress" label="% Avance" className="justify-end" />
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {sortedProjectProgress.map(project => (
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
                                                <TableCell className="text-right">{project.progress.toFixed(2)}%</TableCell>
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
                                                                    {(project.subProducts || []).map((sp, index) => {
                                                                        const progressInfo = project.subProductProgress.find(p => p.id === sp.id);
                                                                        return (
                                                                            <TableRow key={index}>
                                                                                <TableCell>{sp.name || 'N/A'}</TableCell>
                                                                                <TableCell>{sp.annualGoal || 'N/A'}</TableCell>
                                                                                <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                                                                                <TableCell className="text-right">{progressInfo ? progressInfo.progress.toFixed(2) : 0.00}%</TableCell>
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
                        <TabsContent value="1" className="mt-4">{renderQuarterTable(1)}</TabsContent>
                        <TabsContent value="2" className="mt-4">{renderQuarterTable(2)}</TabsContent>
                        <TabsContent value="3" className="mt-4">{renderQuarterTable(3)}</TabsContent>
                        <TabsContent value="4" className="mt-4">{renderQuarterTable(4)}</TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}

    