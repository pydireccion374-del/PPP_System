
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Printer, CheckCircle, Play, AlertTriangle, PauseCircle, ChevronRight, BarChart, PieChart as PieChartIcon } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getPoaMonitoringData, getProjects, getAreas } from '@/lib/data';
import type { Project, SubProduct, PoaMonitoringData, QuarterData, AreaDetails } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { q1Data, q2Data } from '@/lib/poa-data';
import { PoaReportLayout } from '@/components/poa-report-layout';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, Bar, XAxis, YAxis } from 'recharts';

type Quarter = '1' | '2' | '3' | '4';

const ComplianceChart = ({ data }: { data: { name: string; value: number }[] }) => {
    const COLORS = ['#2ca02c', '#ffdd57', '#d62728'];
    return (
        <ResponsiveContainer width="100%" height={200}>
            <PieChart>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    isAnimationActive={false}
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip formatter={(value: number) => `${value.toFixed(2)}%`} />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    );
};

export default function PoaReportPage() {
  const [activeTab, setActiveTab] = useState<Quarter>('1');
  const [projects, setProjects] = useState<Project[]>([]);
  const [areas, setAreas] = useState<AreaDetails[]>([]);
  const [monitoringData, setMonitoringData] = useState<Record<string, PoaMonitoringData['quarters']>>({});
  const [isLoading, setIsLoading] = useState(true);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    async function fetchData() {
        setIsLoading(true);
        const [fetchedProjects, fetchedMonitoringData, fetchedAreas] = await Promise.all([
            getProjects(),
            getPoaMonitoringData(currentYear),
            getAreas(),
        ]);
        setProjects(fetchedProjects);
        setAreas(fetchedAreas);

        const monitoringMap = new Map(fetchedMonitoringData.map(d => [`${d.projectId}-${d.subProductId}`, d.quarters]));
        const initialData: Record<string, PoaMonitoringData['quarters']> = {};
        
        fetchedProjects.forEach(project => {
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
                        '1': { programmed: 0, executed: 0, status: 'Sin Avance', ...q1Entry },
                        '2': { programmed: 0, executed: 0, status: 'Sin Avance', ...q2Entry },
                        '3': { programmed: 0, executed: 0, status: 'Sin Avance' },
                        '4': { programmed: 0, executed: 0, status: 'Sin Avance' },
                    };
                }
            });
        });

        setMonitoringData(initialData);
        setIsLoading(false);
    }
    fetchData();
  }, [currentYear]);

  const quarterData = useMemo((): QuarterData | null => {
    if (isLoading) return null;

    const missionAreaNames = [
        'Viceministerio de Creatividad y Formación Artística',
        'Viceministerio de Desarrollo e Investigación Cultural',
        'Viceministerio de Identidad Cultural y Ciudadanía',
        'Viceministerio de Industrias Culturales',
        'Viceministerio de Patrimonio Cultural',
        'Viceministerio para la Descentralización y Coordinación Territorial',
        'Comisión Nacional Dominicana para la UNESCO',
        'Dirección de Cultura Dominicana en el Exterior'
    ];
     const transversalAreaNames = areas.filter(a => !missionAreaNames.includes(a.name)).map(a => a.name);


    const calculateCompliance = (areaNames: string[]) => {
        const filteredProjects = projects.filter(p => areaNames.includes(p.area));
        const quarterSubProducts = filteredProjects.flatMap(p => 
            (p.subProducts?.length ? p.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct])
            .map(sp => ({
                project: p,
                subProduct: sp,
                data: monitoringData[`${p.id}-${sp.id}`]?.[activeTab]
            }))
        ).filter(item => item.data && (item.data.programmed > 0 || item.data.executed > 0));

        const totalProgrammed = quarterSubProducts.filter(item => item.data.programmed > 0).length;
        const totalExecutedNonProgrammed = quarterSubProducts.filter(item => item.data.programmed === 0 && item.data.executed > 0).length;
        const totalGoals = totalProgrammed + totalExecutedNonProgrammed;

        let highComplianceProgrammed = 0, highComplianceNonProgrammed = 0;
        let mediumComplianceProgrammed = 0, lowComplianceProgrammed = 0;

        quarterSubProducts.forEach(item => {
            const { programmed, executed } = item.data;
            const isProgrammed = programmed > 0;
            const percentage = isProgrammed ? (executed / programmed) * 100 : (executed > 0 ? 100 : 0);

            if (percentage >= 85) {
                if (isProgrammed) highComplianceProgrammed++; else highComplianceNonProgrammed++;
            } else if (percentage >= 60) {
                if (isProgrammed) mediumComplianceProgrammed++;
            } else {
                if (isProgrammed) lowComplianceProgrammed++;
            }
        });

        const highComplianceCount = highComplianceProgrammed + highComplianceNonProgrammed;
        const mediumComplianceCount = mediumComplianceProgrammed;
        const lowComplianceCount = lowComplianceProgrammed;

        return {
            totalProgrammed,
            totalExecutedNonProgrammed,
            totalGoals,
            highComplianceCount,
            mediumComplianceCount,
            lowComplianceCount,
            highComplianceProgrammed,
            highComplianceNonProgrammed,
            mediumComplianceProgrammed,
            lowComplianceProgrammed,
            highCompliancePercentage: totalGoals > 0 ? (highComplianceCount / totalGoals) * 100 : 0,
            mediumCompliancePercentage: totalGoals > 0 ? (mediumComplianceCount / totalGoals) * 100 : 0,
            lowCompliancePercentage: totalGoals > 0 ? (lowComplianceCount / totalGoals) * 100 : 0,
            areaNames: areaNames,
        };
    };

    const missionData = calculateCompliance(missionAreaNames);
    const transversalData = calculateCompliance(transversalAreaNames);

    const projectStatusMap = new Map();
    projects.forEach(project => {
        const subProducts = project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
        const statuses = subProducts
            .map(sp => monitoringData[`${project.id}-${sp.id}`]?.[activeTab]?.status)
            .filter((s) => !!s);

        let projectStatus = 'Sin Avance';
        if (statuses.length > 0) {
            if (statuses.some(s => s === 'Retrasado')) projectStatus = 'Retrasado';
            else if (statuses.some(s => s === 'En Ejecución')) projectStatus = 'En Ejecución';
            else if (statuses.every(s => s === 'Completado')) projectStatus = 'Completado';
            else if (statuses.some(s => s === 'Planificado')) projectStatus = 'Planificado';
        }
        projectStatusMap.set(project.id, projectStatus);
    });

    const completedProjectsCount = Array.from(projectStatusMap.values()).filter(s => s === 'Completado').length;
    const inProgressProjectsCount = Array.from(projectStatusMap.values()).filter(s => s === 'En Ejecución').length;

    const positiveProgressProjects = projects
        .filter(p => ['Completado', 'En Ejecución'].includes(projectStatusMap.get(p.id) || ''))
        .map(p => p.name);

    return {
        totalProgrammedGoals: missionData.totalProgrammed + transversalData.totalProgrammed,
        extraExecutedGoals: missionData.totalExecutedNonProgrammed + transversalData.totalExecutedNonProgrammed,
        totalProjects: projects.length,
        completedProjectsCount,
        inProgressProjectsCount,
        positiveProgressProjects,
        allGoalsInQuarter: missionData.totalGoals + transversalData.totalGoals,
        quarter: activeTab,
        year: currentYear,
        mission: missionData,
        transversal: transversalData,
        monitoringData: monitoringData
    };
  }, [activeTab, projects, monitoringData, isLoading, currentYear, areas]);


  const handlePrint = () => {
    const printContent = document.getElementById('print-content-wrapper');
    if (!printContent) return;

    const printWindow = window.open('', '', 'height=800,width=800');
    if (!printWindow) return;

    printWindow.document.write('<html><head><title>Informe Trimestral de POA</title>');
    printWindow.document.write(`
      <style>
        @import url('https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        @font-face {
          font-family: 'Artifex-CF'; src: url('/fonts/Artifex-CF-Book-.otf') format('opentype'); font-weight: 400; font-style: normal;
        }
        @font-face {
          font-family: 'Artifex-CF'; src: url('/fonts/fonnts.com-Artifex-CF-Demi-Bold.otf') format('opentype'); font-weight: 600; font-style: normal;
        }
        @page { size: letter; margin: 1cm; }
        body { font-family: 'PT Sans', sans-serif; font-size: 9pt; line-height: 1.2; color: black !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .print-container { width: 100%; height: 100%; display: flex; flex-direction: column; }
        header { top: 0; width: 100%; margin-bottom: 1rem; }
        main { flex-grow: 1; }
        table { width: 100%; border-collapse: collapse; margin-top: 0.5rem; font-size: 8pt; }
        th, td { border: 1px solid #ccc; padding: 4px; text-align: left; vertical-align: top; }
        th { background-color: #f2f2f2 !important; font-weight: bold; }
        caption { caption-side: bottom; font-size: 8pt; color: #555; margin-top: 4px; }
        h1, h2, h3, h4, p, div, span, th, td, strong, label, li { color: black !important; }
        .font-artifex { font-family: 'Artifex-CF', serif; }
        .font-bold { font-weight: bold; }
        .font-extralight { font-weight: 200; }
        .font-medium { font-weight: 500; }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .text-lg { font-size: 1.25rem; }
        .text-base { font-size: 1rem; }
        .flex { display: flex; }
        .flex-col { flex-direction: column; }
        .items-center { align-items: center; }
        .justify-center { justify-content: center; }
        .justify-between { justify-content: space-between; }
        .h-24 { height: 6rem; }
        .w-24 { width: 6rem; }
        .mt-2 { margin-top: 0.5rem; }
        .mt-4 { margin-top: 1rem; }
        .mt-8 { margin-top: 2rem; }
        .mb-2 { margin-bottom: 0.5rem; }
        .mb-4 { margin-bottom: 1rem; }
        .my-1 { margin-top: 0.25rem; margin-bottom: 0.25rem; }
        .p-2 { padding: 0.5rem; }
        .ministry-logo-print path { fill: #0D2D50; }
        .ministry-logo-print hr { border-color: #8D1C3D; border-top-width: 2px; }
        .ministry-logo-print p:last-child { color: #8D1C3D; }
        .no-print { display: none; }
        .page-break { page-break-before: always; }
        .report-section { border: 1px solid #eee; padding: 1rem; border-radius: 4px; background-color: #fcfcfc !important; }
        .report-section p, .report-section li { margin-bottom: 0.5rem; }
        .project-list { column-count: 2; column-gap: 2rem; list-style-position: inside; padding-left: 0; }
        .project-list li { margin-bottom: 0.25rem; }
        .report-section ul { list-style-type: disc; padding-left: 1.5rem; }
        .formula-container { display: flex; align-items: center; justify-content: center; margin: 1rem 0; gap: 0.5rem; }
        .formula { font-style: italic; }
        .formula-fraction { display: inline-block; text-align: center; vertical-align: middle; }
        .formula-numerator { border-bottom: 1px solid black; padding: 0 0.5rem; }
        .formula-denominator { padding: 0 0.5rem; }
        .semaforo-table { width: 60%; margin-left: auto; margin-right: auto; border-collapse: collapse; }
        .semaforo-table th, .semaforo-table td { border: 1px solid black; text-align: center; padding: 0.25rem; }
        .semaforo-table th { background-color: #0D2D50 !important; color: white !important; font-weight: bold; }
        .semaforo-legend { width: 2rem; height: 1rem; display: inline-block; border: 1px solid #ccc; margin: auto; }
        .analysis-table { width: 100%; border-collapse: collapse; margin-top: 1rem; margin-bottom: 1rem; }
        .analysis-table th, .analysis-table td { border: 1px solid black; text-align: center; padding: 0.25rem; vertical-align: middle; }
        .analysis-table th { background-color: #0D2D50 !important; color: white !important; font-weight: bold; }
        .analysis-table .bg-green-cell { background-color: #2ca02c !important; color: white !important; }
        .analysis-table .bg-yellow-cell { background-color: #ffdd57 !important; color: black !important; }
        .analysis-table .bg-red-cell { background-color: #d62728 !important; color: white !important; }
        .grid { display: grid; }
        .grid-cols-1 { grid-template-columns: repeat(1, 1fr); }
        .grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
        .grid-cols-4 { grid-template-columns: repeat(4, 1fr); }
        .gap-2 { gap: 0.5rem; }
        .gap-4 { gap: 1rem; }
        .gap-8 { gap: 2rem; }
        .space-y-2 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.5rem; }
        .recharts-responsive-container { display: block !important; width: 100% !important; height: 240px !important; }
        .chart-container-print .recharts-surface { overflow: visible !important; width: 100% !important; height: 100% !important; }
        .chart-container-print .recharts-wrapper { width: 100% !important; height: 100% !important; }
        .chart-container-print { height: 240px; }
        .strategic-axis-arrow {
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            width: 40px;
            height: 40px;
            background-color: #0D2D50;
            color: white;
            font-weight: bold;
            clip-path: polygon(0% 0%, 75% 0%, 100% 50%, 75% 100%, 0% 100%);
        }
        .strategic-axis-text {
            background-color: #f8f9fa;
            border: 1px solid #dee2e6;
            border-left: none;
            padding: 0.5rem 1rem;
            flex-grow: 1;
            border-radius: 0 0.25rem 0.25rem 0;
        }
        .strategic-axis-text p { margin: 0; }
      </style>
    `);
    printWindow.document.write('</head><body>');
    printWindow.document.write(printContent.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 250);
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
        case 'Completado': return 'bg-green-100';
        case 'En Ejecución': return 'bg-blue-100';
        case 'Planificado': return 'bg-gray-100';
        case 'Retrasado': return 'bg-orange-100';
        case 'Sin Avance': return 'bg-red-100';
        default: return '';
    }
  };

  const renderContentByArea = (area: AreaDetails, quarter: Quarter, isPrinting: boolean) => {
    const areaProjects = projects.filter(p => p.area === area.name);
     const subProductsForArea = areaProjects.flatMap(project => 
        (project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct]).map(sp => {
            const data = monitoringData[`${project.id}-${sp.id}`]?.[quarter];
            return { sp, project, data };
        })
    );
    
    let itemsToRender = subProductsForArea;

    if (!isPrinting) {
      itemsToRender = subProductsForArea.filter(item => item.data && (item.data.programmed > 0 || item.data.executed > 0));
    }
    
    if (areaProjects.length === 0) {
       return null;
    }
    
    if (itemsToRender.length === 0 && !isPrinting) {
        return (
          <TableRow>
            <TableCell colSpan={8} className="text-center h-24">No hay metas programadas o ejecutadas para este trimestre en esta área.</TableCell>
          </TableRow>
        );
    }
    

    return (
        <React.Fragment key={area.id}>
             {itemsToRender.map(({sp, project, data}, index) => {
                if (!sp) return null;
                const quarterData = data || { programmed: 0, executed: 0, status: 'Sin Avance' };

                let executionPercentage = 0;
                if (quarterData.programmed > 0) {
                    executionPercentage = Math.round((quarterData.executed / quarterData.programmed) * 100);
                } else if (quarterData.executed > 0) {
                    executionPercentage = 100;
                }
                
                const isFirstSubProductForProject = itemsToRender.findIndex(item => item.project.id === project.id) === index;
                
                const isInactiveForPrint = isPrinting && quarterData.programmed === 0 && quarterData.executed === 0;

                return (
                     <TableRow key={`${project.id}-${sp.id}`}>
                        <TableCell className="font-medium">{isFirstSubProductForProject ? project.name : ''}</TableCell>
                        <TableCell>{sp.name || 'N/A'}</TableCell>
                        <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                        <TableCell className="text-center">{sp.annualGoal || 'N/A'}</TableCell>
                        <TableCell className="text-center">{isInactiveForPrint ? 'N/A' : quarterData.programmed}</TableCell>
                        <TableCell className="text-center">{isInactiveForPrint ? 'N/A' : quarterData.executed}</TableCell>
                        <TableCell className="text-center">
                            {isInactiveForPrint ? 'N/A' : (
                                <div className="flex items-center justify-center gap-2">
                                    <span>{executionPercentage}%</span>
                                    <Progress value={executionPercentage} className="w-20" />
                                </div>
                            )}
                        </TableCell>
                        <TableCell className={cn("text-center", getStatusColor(quarterData.status))}>{quarterData.status}</TableCell>
                    </TableRow>
                )
             })}
        </React.Fragment>
    )
  }

  const PageContent = ({ quarter, projects, isPrinting = false }: { quarter: Quarter, projects: Project[], isPrinting?: boolean }) => {
    if (isLoading || !quarterData) return (
      <div className="space-y-6">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
      
    const missionChartData = [
        { name: 'Alto', value: quarterData.mission.highCompliancePercentage },
        { name: 'Medio', value: quarterData.mission.mediumCompliancePercentage },
        { name: 'Bajo', value: quarterData.mission.lowCompliancePercentage },
    ].filter(d => d.value > 0);

    const transversalChartData = [
        { name: 'Alto', value: quarterData.transversal.highCompliancePercentage },
        { name: 'Medio', value: quarterData.transversal.mediumCompliancePercentage },
        { name: 'Bajo', value: quarterData.transversal.lowCompliancePercentage },
    ].filter(d => d.value > 0);

    return (
       <div className="bg-white p-6 md:p-8 lg:p-12 rounded-lg shadow-lg">
          <div className="space-y-8">
            <PoaReportLayout.ExecutiveSummary quarterData={quarterData} />
            <PoaReportLayout.InstitutionalFrameworkSection />
            <PoaReportLayout.StrategicAxesSection />
            
            <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="methodology">
                    <AccordionTrigger className="text-xl font-bold text-center justify-center">
                         Aspectos Metodológicos
                    </AccordionTrigger>
                    <AccordionContent>
                       <PoaReportLayout.MethodologySection />
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
            
            <Accordion type="single" collapsible className="w-full" defaultValue="analysis">
              <AccordionItem value="analysis">
                <AccordionTrigger className="text-xl font-bold text-center justify-center">
                  Análisis General del Cumplimiento del POA
                </AccordionTrigger>
                <AccordionContent>
                  <PoaReportLayout.PoaComplianceAnalysis quarterData={quarterData} projects={projects} isPrinting={isPrinting} />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            
             <div className="space-y-6">
                <h2 className="text-xl font-bold text-center">Análisis de Cumplimiento - Trimestre {quarter}</h2>
                <div className="grid md:grid-cols-2 gap-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Áreas Misionales</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ComplianceChart data={missionChartData} />
                            <p className="text-xs text-muted-foreground mt-4">
                                {quarterData.mission.totalGoals} metas en total ({quarterData.mission.totalProgrammed} programadas).
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Áreas Transversales</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <ComplianceChart data={transversalChartData} />
                             <p className="text-xs text-muted-foreground mt-4">
                                {quarterData.transversal.totalGoals} metas en total ({quarterData.transversal.totalProgrammed} programadas).
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="matrices">
                    <AccordionTrigger className="text-xl font-bold text-center justify-center">
                        Matrices de Levantamiento de Actividades Trimestrales
                    </AccordionTrigger>
                    <AccordionContent>
                       <PoaReportLayout quarterData={quarterData} areas={areas} projects={projects}>
                            {(area, qtr, isPrinting) => renderContentByArea(area, qtr, isPrinting)}
                        </PoaReportLayout>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
          </div>
          
          <div id="print-content-wrapper" className="hidden">
             {quarterData && (
                <PoaReportLayout quarterData={quarterData} areas={areas} projects={projects} isPrinting>
                  {(area, qtr, isPrinting) => renderContentByArea(area, qtr, isPrinting)}
                </PoaReportLayout>
             )}
          </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between no-print">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Informe Trimestral de POA</h1>
                <p className="text-muted-foreground">
                    Seleccione un trimestre para ver y imprimir el informe de progreso.
                </p>
            </div>
            <div className="flex items-center gap-2">
                <Button onClick={handlePrint} variant="outline" disabled={isLoading}>
                    <Printer className="mr-2 h-4 w-4" />
                    Imprimir Informe
                </Button>
                <Button asChild variant="outline">
                    <Link href="/poa-monitoring">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Volver al Monitoreo
                    </Link>
                </Button>
            </div>
        </div>
        
        <Tabs defaultValue="1" className="w-full no-print" onValueChange={(value) => setActiveTab(value as Quarter)}>
            <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="1">Trimestre 1</TabsTrigger>
                <TabsTrigger value="2">Trimestre 2</TabsTrigger>
                <TabsTrigger value="3">Trimestre 3</TabsTrigger>
                <TabsTrigger value="4">Trimestre 4</TabsTrigger>
            </TabsList>
            <div className="mt-6">
              <TabsContent value="1"><PageContent quarter="1" projects={projects} /></TabsContent>
              <TabsContent value="2"><PageContent quarter="2" projects={projects} /></TabsContent>
              <TabsContent value="3"><PageContent quarter="3" projects={projects} /></TabsContent>
              <TabsContent value="4"><PageContent quarter="4" projects={projects} /></TabsContent>
            </div>
        </Tabs>
    </div>
  );
}

    