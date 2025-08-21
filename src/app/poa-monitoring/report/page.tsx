
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Printer } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getPoaMonitoringData, getProjects, getAreas } from '@/lib/data';
import type { Project, SubProduct, PoaMonitoringData, QuarterlyGoalData, AreaDetails, QuarterData, AreaComplianceData } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { q1Data, q2Data } from '@/lib/poa-data';
import { PoaReportLayout } from '@/components/poa-report-layout';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

type Quarter = '1' | '2' | '3' | '4';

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


    const calculateCompliance = (areaNames: string[]): AreaComplianceData => {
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

    const projectStatusMap = new Map<string, QuarterlyGoalData['status']>();
    projects.forEach(project => {
        const subProducts = project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
        const statuses = subProducts
            .map(sp => monitoringData[`${project.id}-${sp.id}`]?.[activeTab]?.status)
            .filter((s): s is QuarterlyGoalData['status'] => !!s);

        let projectStatus: QuarterlyGoalData['status'] = 'Sin Avance';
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
        .h-80 { height: 20rem; }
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
        .grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
        .gap-4 { gap: 1rem; }
        .recharts-responsive-container { width: 100% !important; height: 100% !important; }
        .recharts-surface { overflow: visible; }
        .recharts-wrapper { width: 100% !important; height: 100% !important; }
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

  const renderContentByArea = (area: AreaDetails, quarter: Quarter) => {
    const areaProjects = projects.filter(p => p.area === area.name);
     const subProductsForArea = areaProjects.flatMap(project => 
        (project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct]).map(sp => {
            const data = monitoringData[`${project.id}-${sp.id}`]?.[quarter];
            return data && (data.programmed > 0 || data.executed > 0) ? { ...sp, projectName: project.name } : null;
        })
    ).filter(Boolean);

    if (subProductsForArea.length === 0) return null;

    return (
        <React.Fragment key={area.id}>
             {subProductsForArea.map((sp) => {
                if (!sp) return null;
                const project = areaProjects.find(p => p.name === sp.projectName)!;
                const data = monitoringData[`${project.id}-${sp.id}`]?.[quarter];
                if (!data) return null;

                let executionPercentage = 0;
                if (data.programmed > 0) {
                    executionPercentage = Math.round((data.executed / data.programmed) * 100);
                } else if (data.executed > 0) {
                    executionPercentage = 100;
                }
                
                return (
                     <TableRow key={`${project.id}-${sp.id}`}>
                        <TableCell className="font-medium">{project.name}</TableCell>
                        <TableCell>{sp.name || 'N/A'}</TableCell>
                        <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                        <TableCell className="text-center">{sp.annualGoal || 'N/A'}</TableCell>
                        <TableCell className="text-center">{data.programmed}</TableCell>
                        <TableCell className="text-center">{data.executed}</TableCell>
                        <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-2">
                                <span>{executionPercentage}%</span>
                                <Progress value={executionPercentage} className="w-20" />
                            </div>
                        </TableCell>
                        <TableCell className={cn("text-center", getStatusColor(data.status))}>{data.status}</TableCell>
                    </TableRow>
                )
             })}
        </React.Fragment>
    )
  }

  const PageContent = ({ quarter, projects }: { quarter: Quarter, projects: Project[] }) => {
    if (isLoading || !quarterData) return (
      <div className="space-y-6">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );

    return (
      <div className="space-y-6">
        <div className="p-6 bg-background rounded-lg border">
          <h2 className="text-xl font-bold mb-4 text-center">Resumen Ejecutivo - Trimestre {quarter}</h2>
          <PoaReportLayout.ExecutiveSummary quarterData={quarterData} />
        </div>

        <div className="p-6 bg-background rounded-lg border">
            <h2 className="text-xl font-bold mb-4 text-center">Aspectos Metodológicos</h2>
            <PoaReportLayout.MethodologySection />
        </div>

        <div className="p-6 bg-background rounded-lg border">
            <h2 className="text-xl font-bold mb-4 text-center">Análisis de Cumplimiento - Trimestre {quarter}</h2>
            <PoaReportLayout.PoaComplianceAnalysis quarterData={quarterData} projects={projects} />
        </div>
        
        <div id="print-content-wrapper" className="hidden">
           {quarterData && (
              <PoaReportLayout quarterData={quarterData} areas={areas} projects={projects}>
                {renderContentByArea}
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

    