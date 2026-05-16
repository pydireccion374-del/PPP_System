
'use client';

import React, { useEffect, useState, useMemo, Fragment } from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Printer, Download, ChevronDown, ChevronRight, ArrowUpDown } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getPoaMonitoringData, getProjects, getAreas } from '@/lib/data';
import type { Project, SubProduct, PoaMonitoringData, QuarterData, AreaDetails, QuarterlyData } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { q1Data, q2Data } from '@/lib/poa-data';
import { PoaReportLayout } from '@/components/poa-report-layout';
import { useToast } from '@/hooks/use-toast';
import { useSearchParams } from 'next/navigation';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';


type Quarter = '1' | '2' | '3' | '4';
type TabId = Quarter | 'general';


type SortConfig = {
  key: 'name' | 'progress';
  direction: 'ascending' | 'descending';
};

export default function PoaReportPage() {
  const [activeTab, setActiveTab] = useState<TabId>('1');
  const [projects, setProjects] = useState<Project[]>([]);
  const [areas, setAreas] = useState<AreaDetails[]>([]);
  const [monitoringData, setMonitoringData] = useState<Record<string, PoaMonitoringData['quarters']>>({});
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  
  const searchParams = useSearchParams();
  const yearFilter = searchParams.get('year') || new Date().getFullYear().toString();
  const currentYear = yearFilter === 'all' ? new Date().getFullYear() : parseInt(yearFilter, 10);

  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({});
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'name', direction: 'ascending' });

  useEffect(() => {
    async function fetchData() {
        setIsLoading(true);
        const [fetchedProjects, fetchedMonitoringData, fetchedAreas] = await Promise.all([
            getProjects(),
            getPoaMonitoringData(currentYear),
            getAreas(),
        ]);
        
        const projectsForYear = fetchedProjects.filter(p => p.year === currentYear);
        setProjects(projectsForYear);
        setAreas(fetchedAreas);

        const monitoringMap = new Map(fetchedMonitoringData.map(d => [`${d.projectId}-${d.subProductId}-${d.year}`, d.quarters]));
        const initialData: Record<string, PoaMonitoringData['quarters']> = {};
        
        projectsForYear.forEach(project => {
            const products = (project.subProducts && project.subProducts.length > 0)
                ? project.subProducts
                : [{ id: 'default', name: 'N/A' } as SubProduct];
            
            products.forEach(sp => {
                const key = `${project.id}-${sp.id}`;
                const fullKey = `${project.id}-${sp.id}-${currentYear}`;
                if (monitoringMap.has(fullKey)) {
                    initialData[key] = monitoringMap.get(fullKey)!;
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
  }, [currentYear]);

  const toggleProjectExpansion = (projectId: string) => {
    setExpandedProjects(prev => ({ ...prev, [projectId]: !prev[projectId] }));
  };

  const projectProgressData = useMemo(() => {
      return projects.map(project => {
          const subProducts = (project.subProducts && project.subProducts.length > 0)
              ? project.subProducts
              : [{ id: 'default', name: 'N/A' } as SubProduct];
  
          const subProductProgress = subProducts.map(sp => {
              const key = `${project.id}-${sp.id}`;
              const data = monitoringData[key];
              if (!data) return { id: sp.id, name: sp.name, progress: 0, status: 'Sin Ejecución' as QuarterlyData['status'], isCountable: false, annualGoal: sp.annualGoal || 0 };
  
              const totalExecuted = (['1', '2', '3', '4'] as const).reduce((sum, q) => sum + Number(data[q]?.executed || 0), 0);
              const annualGoal = sp.annualGoal || 0;
              
              let progress = 0;
              if (annualGoal > 0) {
                  progress = Math.min(((totalExecuted / annualGoal) * 100), 100);
              } else if (totalExecuted > 0) {
                  progress = 100;
              }
              
<<<<<<< HEAD
              let latestStatus: QuarterlyData['status'] = 'Sin Ejecución';
              for (const q of ['4', '3', '2', '1'] as const) {
                  const quarterStatus = data[q]?.status;
                  if (quarterStatus && quarterStatus !== 'Sin Ejecución') {
=======
              let latestStatus: QuarterlyData['status'] = 'Sin Avance';
              for (const q of ['4', '3', '2', '1'] as const) {
                  const quarterStatus = data[q]?.status;
                  if (quarterStatus && quarterStatus !== 'Sin Avance') {
>>>>>>> 4adcc859f5f5aab4b6c9353dc0c190d0d4b7e77a
                      latestStatus = quarterStatus;
                      break;
                  }
              }
              return { id: sp.id, name: sp.name, progress, status: latestStatus, isCountable: true, annualGoal };
          });
  
          const activeSubProducts = subProductProgress.filter(sp => sp.status !== 'Cancelado' && sp.status !== 'Pospuesto' && (sp.annualGoal || 0) > 0);
          const totalProgress = activeSubProducts.reduce((sum, sp) => sum + sp.progress, 0);
          const averageProgress = Math.min(activeSubProducts.length > 0 ? totalProgress / activeSubProducts.length : 0, 100);
          
          let projectStatus: QuarterlyData['status'] = 'Sin Ejecución';
          if (subProductProgress.length > 0 && activeSubProducts.length === 0) {
              const allCanceled = subProductProgress.every(sp => sp.status === 'Cancelado');
              const allPospuesto = subProductProgress.every(sp => sp.status === 'Pospuesto' || sp.status === 'Cancelado');
              if (allCanceled) projectStatus = 'Cancelado';
              else if (allPospuesto) projectStatus = 'Pospuesto';
          } else if (averageProgress >= 100) {
              projectStatus = 'Completado';
          } else if (averageProgress > 0) {
              if (activeSubProducts.some(p => p.status === 'Retrasado')) projectStatus = 'Retrasado';
              else projectStatus = 'En Ejecución';
          } else {
              if (activeSubProducts.some(p => p.status === 'Planificado')) projectStatus = 'Planificado';
          }
  
          return {
              ...project,
              progress: averageProgress,
              status: projectStatus,
              subProductProgress,
          };
      });
  }, [projects, monitoringData]);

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

  const SortableHeader = ({ column, label, className }: { column: SortConfig['key'], label: string, className?: string }) => (
      <Button variant="ghost" onClick={() => requestSort(column)} className={cn("px-1", className)}>
          {label}
          <ArrowUpDown className={cn("ml-2 h-4 w-4", sortConfig.key === column ? 'text-foreground' : 'text-muted-foreground/50')} />
      </Button>
  );

  const quarterData = useMemo((): QuarterData | null => {
    if (isLoading || !['1', '2', '3', '4'].includes(activeTab)) return null;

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
                data: monitoringData[`${p.id}-${sp.id}`]?.[activeTab as Quarter]
            }))
        ).filter(item => item.data && (item.data.programmed > 0 || item.data.executed > 0));

        const totalProgrammed = quarterSubProducts.filter(item => item.data.programmed > 0).length;
        const totalExecutedNonProgrammed = quarterSubProducts.filter(item => item.data.programmed === 0 && item.data.executed > 0).length;
        const totalGoals = totalProgrammed + totalExecutedNonProgrammed;
        
        let highComplianceProgrammed = 0, mediumComplianceProgrammed = 0, lowComplianceProgrammed = 0;
        let highComplianceNonProgrammed = 0;
        
        quarterSubProducts.forEach(item => {
            const { programmed, executed } = item.data;
            const isProgrammed = programmed > 0;
            const percentage = isProgrammed ? (executed / programmed) * 100 : (executed > 0 ? 100 : 0);
        
            if (isProgrammed) {
                if (percentage >= 85) highComplianceProgrammed++;
                else if (percentage >= 60) mediumComplianceProgrammed++;
                else lowComplianceProgrammed++;
            } else if (executed > 0) {
                // Non-programmed are considered 100% executed if they have any execution
                highComplianceNonProgrammed++;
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

    const cumulativeProjectStatus = new Map<string, { completed: boolean, inProgress: boolean }>();

    projects.forEach(project => {
        const subProducts = project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
        let totalAnnualGoal = 0;
        let totalExecutedToDate = 0;
        let isInProgress = false;

        subProducts.forEach(sp => {
            totalAnnualGoal += sp.annualGoal || 0;
            for (let q = 1; q <= parseInt(activeTab); q++) {
                const quarterKey = q.toString() as Quarter;
                const data = monitoringData[`${project.id}-${sp.id}`]?.[quarterKey];
                if (data) {
                    totalExecutedToDate += data.executed;
                    if (data.status === 'En Ejecución' || data.status === 'Retrasado') {
                        isInProgress = true;
                    }
                }
            }
        });

        const isCompleted = totalAnnualGoal > 0 && totalExecutedToDate >= totalAnnualGoal;
        
        cumulativeProjectStatus.set(project.id, { 
            completed: isCompleted, 
            inProgress: !isCompleted && isInProgress 
        });
    });

    const completedProjectsCount = Array.from(cumulativeProjectStatus.values()).filter(s => s.completed).length;
    const inProgressProjectsCount = Array.from(cumulativeProjectStatus.values()).filter(s => s.inProgress).length;
    
    const positiveProgressProjects = projects
        .filter(p => {
            const subProducts = p.subProducts?.length ? p.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
            return subProducts.some(sp => {
                 const data = monitoringData[`${p.id}-${sp.id}`]?.[activeTab as Quarter];
                 return data && (data.status === 'Completado' || data.status === 'En Ejecución');
            })
        })
        .map(p => p.name)
        .slice(0, 10);

    return {
        totalProgrammedGoals: missionData.totalProgrammed + transversalData.totalProgrammed,
        extraExecutedGoals: missionData.totalExecutedNonProgrammed + transversalData.totalExecutedNonProgrammed,
        totalProjects: projects.length,
        completedProjectsCount,
        inProgressProjectsCount,
        positiveProgressProjects,
        allGoalsInQuarter: missionData.totalGoals + transversalData.totalGoals,
        quarter: activeTab as Quarter,
        year: currentYear,
        mission: missionData,
        transversal: transversalData,
        monitoringData: monitoringData
    };
  }, [activeTab, projects, monitoringData, isLoading, currentYear, areas]);

  const annualData = useMemo((): QuarterData | null => {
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

    const calculateAnnualCompliance = (areaNames: string[]) => {
        const filteredProjects = projects.filter(p => areaNames.includes(p.area));
        
        const aggregatedSubProducts = filteredProjects.flatMap(p => 
            (p.subProducts?.length ? p.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct])
            .map(sp => {
                const data = monitoringData[`${p.id}-${sp.id}`];
                if (!data) return null;
    
                const totalProgrammed = ['1', '2', '3', '4'].reduce((sum, q) => sum + (data[q as Quarter]?.programmed || 0), 0);
                const totalExecuted = ['1', '2', '3', '4'].reduce((sum, q) => sum + (data[q as Quarter]?.executed || 0), 0);
                
                return { totalProgrammed, totalExecuted };
            })
        ).filter((item): item is NonNullable<typeof item> => item !== null && (item.totalProgrammed > 0 || item.totalExecuted > 0));
        
        const totalProgrammed = aggregatedSubProducts.filter(item => item.totalProgrammed > 0).length;
        const totalExecutedNonProgrammed = aggregatedSubProducts.filter(item => item.totalProgrammed === 0 && item.totalExecuted > 0).length;
        const totalGoals = totalProgrammed + totalExecutedNonProgrammed;
        
        let highComplianceProgrammed = 0, mediumComplianceProgrammed = 0, lowComplianceProgrammed = 0;
        let highComplianceNonProgrammed = 0;
        
        aggregatedSubProducts.forEach(item => {
            const { totalProgrammed, totalExecuted } = item;
            const isProgrammed = totalProgrammed > 0;
            const percentage = isProgrammed ? (totalExecuted / totalProgrammed) * 100 : (totalExecuted > 0 ? 100 : 0);
        
            if (isProgrammed) {
                if (percentage >= 85) highComplianceProgrammed++;
                else if (percentage >= 60) mediumComplianceProgrammed++;
                else lowComplianceProgrammed++;
            } else if (totalExecuted > 0) {
                highComplianceNonProgrammed++;
            }
        });

        const highComplianceCount = highComplianceProgrammed + highComplianceNonProgrammed;
        const mediumComplianceCount = mediumComplianceProgrammed;
        const lowComplianceCount = lowComplianceProgrammed;

        return {
            totalProgrammed, totalExecutedNonProgrammed, totalGoals, highComplianceCount, mediumComplianceCount, lowComplianceCount,
            highComplianceProgrammed, highComplianceNonProgrammed, mediumComplianceProgrammed, lowComplianceProgrammed,
            highCompliancePercentage: totalGoals > 0 ? (highComplianceCount / totalGoals) * 100 : 0,
            mediumCompliancePercentage: totalGoals > 0 ? (mediumComplianceCount / totalGoals) * 100 : 0,
            lowCompliancePercentage: totalGoals > 0 ? (lowComplianceCount / totalGoals) * 100 : 0,
            areaNames,
        };
    };

    const missionData = calculateAnnualCompliance(missionAreaNames);
    const transversalData = calculateAnnualCompliance(transversalAreaNames);

    const completedProjectsCount = sortedProjectProgress.filter(p => p.status === 'Completado').length;
    const inProgressProjectsCount = sortedProjectProgress.filter(p => p.status === 'En Ejecución' || p.status === 'Retrasado').length;

    const positiveProgressProjects = sortedProjectProgress
        .filter(p => p.progress > 0 && p.status !== 'Completado')
        .map(p => p.name)
        .slice(0, 10);
        
    return {
        totalProgrammedGoals: missionData.totalProgrammed + transversalData.totalProgrammed,
        extraExecutedGoals: missionData.totalExecutedNonProgrammed + transversalData.totalExecutedNonProgrammed,
        totalProjects: projects.length,
        completedProjectsCount,
        inProgressProjectsCount,
        positiveProgressProjects,
        allGoalsInQuarter: missionData.totalGoals + transversalData.totalGoals,
        quarter: 'annual',
        year: currentYear,
        mission: missionData,
        transversal: transversalData,
        monitoringData: monitoringData
    };
}, [isLoading, projects, monitoringData, currentYear, areas, sortedProjectProgress]);


    const getPrintStyles = () => `
      @import url('https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap');
      @font-face {
        font-family: 'Artifex-CF'; src: url('/fonts/Artifex-CF-Book-.otf') format('opentype'); font-weight: 400; font-style: normal;
      }
      @font-face {
        font-family: 'Artifex-CF'; src: url('/fonts/fonnts.com-Artifex-CF-Demi-Bold.otf') format('opentype'); font-weight: 600; font-style: normal;
      }
      @page { size: letter; margin: 1cm; }
      body { font-family: 'PT Sans', sans-serif; font-size: 11pt; line-height: 1.4; color: black !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .print-container { width: 100%; height: 100%; display: flex; flex-direction: column; }
      header { top: 0; width: 100%; margin-bottom: 1rem; }
      main { flex-grow: 1; }
      table { width: 100%; border-collapse: collapse; margin-top: 0.5rem; font-size: 8pt; }
      th, td { border: 1px solid #ccc; padding: 4px; text-align: left; vertical-align: top; }
      th { background-color: #0D2D50 !important; color: white !important; font-weight: bold; }
      caption { caption-side: bottom; font-size: 8pt; color: #555; margin-top: 4px; text-align: center; }
      h1, h2, h3, h4, p, div, span, td, strong, label, li { color: black !important; }
      h3.text-lg { font-size: 11pt !important; }
      .font-artifex { font-family: 'Artifex-CF', serif; }
      .font-bold { font-weight: bold; }
      .font-extralight { font-weight: 200; }
      .font-medium { font-weight: 500; }
      .text-center { text-align: center; }
      .text-right { text-align: right; }
      .text-justify { text-align: justify; }
      .text-base { font-size: 1rem; }
      .flex { display: flex; }
      .flex-col { flex-direction: column; }
      .items-center { align-items: center; }
      .items-start { align-items: flex-start; }
      .justify-center { justify-content: center; }
      .justify-between { justify-content: space-between; }
      .h-24 { height: 6rem; }
      .w-24 { width: 6rem; }
      .mt-1 { margin-top: 0.25rem; }
      .mt-2 { margin-top: 0.5rem; }
      .mt-4 { margin-top: 1rem; }
      .mt-8 { margin-top: 2rem; }
      .mb-2 { margin-bottom: 0.5rem; }
      .mb-4 { margin-bottom: 1rem; }
      .my-1 { margin-top: 0.25rem; margin-bottom: 0.25rem; }
      .p-2 { padding: 0.5rem; }
      .ministry-logo-print {
        display: block !important;
        text-align: center;
        padding: 1rem;
      }
      .ministry-logo-print p, .ministry-logo-print hr {
        color: black !important;
        border-color: black !important;
      }
      .no-print { display: none; }
      .page-break-after { page-break-after: always; }
      .page-break-before { page-break-before: always; }
      .page-break-inside-avoid { page-break-inside: avoid; }
      .report-section { border: none !important; box-shadow: none !important; padding: 0 !important; }
      .report-section p, .report-section li { margin-bottom: 0.5rem; }
      .project-list { padding-left: 1.5rem; list-style-position: outside; }
      .project-list li { margin-bottom: 0.25rem; }
      .report-section ul { list-style-type: disc; padding-left: 1.5rem; }
      .formula-container { display: flex; align-items: center; justify-content: center; margin: 1rem 0; gap: 0.5rem; }
      .formula { font-style: italic; }
      .formula-fraction { display: inline-flex; flex-direction: column; text-align: center; vertical-align: middle; }
      .formula-numerator { padding: 0 0.5rem; }
      .formula-denominator { border-top: 1px solid black; padding: 0 0.5rem; }
      .semaforo-table { width: 60%; margin-left: auto; margin-right: auto; border-collapse: collapse; }
      .semaforo-table th, .semaforo-table td { border: 1px solid black; text-align: center; padding: 0.25rem; }
      .semaforo-table th { background-color: #0D2D50 !important; color: white !important; font-weight: bold; }
      .semaforo-legend { width: 2rem; height: 1rem; display: inline-block; border: 1px solid #ccc; margin: auto; }
      .analysis-table, .performance-table { width: 100%; border-collapse: collapse; margin-top: 1rem; margin-bottom: 1rem; }
      .analysis-table th, .analysis-table td, .performance-table th, .performance-table td { border: 1px solid black; text-align: center; padding: 0.25rem; vertical-align: middle; }
      .analysis-table th, .performance-table th { background-color: #0D2D50 !important; color: white !important; font-weight: bold; }
      .analysis-table .bg-green-cell, .performance-table .semaforo-alto { background-color: #d4edda !important; color: #155724 !important; }
      .analysis-table .bg-yellow-cell, .performance-table .semaforo-medio { background-color: #fff3cd !important; color: #856404 !important; }
      .analysis-table .bg-red-cell, .performance-table .semaforo-bajo { background-color: #f8d7da !important; color: #721c24 !important; }
      .status-completado { background-color: #d4edda !important; }
      .status-en-ejecucion { background-color: #cce5ff !important; }
      .status-planificado { background-color: #e2e3e5 !important; }
      .status-retrasado { background-color: #fff3cd !important; }
      .status-sin-avance { background-color: #f8d7da !important; }
      .grid { display: grid; }
      .grid-cols-1 { grid-template-columns: repeat(1, 1fr); }
      .grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
      .grid-cols-4 { grid-template-columns: repeat(4, 1fr); }
      .gap-0 { gap: 0; }
      .gap-2 { gap: 0.5rem; }
      .gap-4 { gap: 1rem; }
      .gap-8 { gap: 2rem; }
      .space-y-2 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.5rem; }
      .cover-page-print-only {
        display: flex;
      }
      @media screen {
        .cover-page-print-only {
          display: none;
        }
      }
      .chart-container-print { display: flex !important; justify-content: center !important; }
      .chart-container-print > div {
        display: block !important;
      }
       .strategic-axis-arrow {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 2.5rem;
        height: 2.5rem;
        background-color: hsl(211, 100%, 23%) !important;
        color: white !important;
        font-weight: bold;
        clip-path: polygon(0 0, 100% 0, 50% 100%, 0 100%);
      }
      .strategic-axis-text {
        background-color: #f2f2f2 !important;
        border: 1px solid #ccc !important;
        border-left: 0 !important;
        padding: 0.5rem;
        flex-grow: 1;
        border-top-right-radius: 0.375rem;
        border-bottom-right-radius: 0.375rem;
      }
       .strategic-axis-text p {
          margin: 0;
       }
  `;

  const handlePrint = () => {
    const reportContent = document.getElementById('report-visible-content');
    if (!reportContent) return;

    const printWindow = window.open('', '', 'height=800,width=1000');
    if (!printWindow) return;

    printWindow.document.write('<html><head><title>Informe Trimestral de POA</title>');
    printWindow.document.write(`<style>${getPrintStyles()}</style>`);
    printWindow.document.write('</head><body>');
    printWindow.document.write(reportContent.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
  };
  
  const handleDownloadPdf = async () => {
    const reportContent = document.getElementById('report-visible-content');
    if (!reportContent) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se encontró el contenido del informe.' });
      return;
    }

    setIsLoading(true);
    toast({ title: 'Generando PDF', description: 'Por favor espere...' });

    try {
      // Scroll to top before capture
      window.scrollTo(0, 0);
      await new Promise(r => setTimeout(r, 400));

      const rect = reportContent.getBoundingClientRect();

      // Capture document.body with clipping to the report area.
      // This avoids the "Unable to find element in cloned iframe" bug
      // caused by Next.js iframes and SVG animations inside a specific element.
      const canvas = await html2canvas(document.body, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        x: rect.left + window.scrollX,
        y: rect.top + window.scrollY,
        width: rect.width,
        height: reportContent.scrollHeight,
        windowWidth: document.documentElement.scrollWidth,
        windowHeight: document.documentElement.scrollHeight,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'letter' });

      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imgWidth = pageW;
      const imgHeight = (canvas.height * pageW) / canvas.width;

      let yOffset = 0;
      let pageCount = 0;
      while (yOffset < imgHeight) {
        if (pageCount > 0) pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, -yOffset, imgWidth, imgHeight);
        yOffset += pageH;
        pageCount++;
      }

      pdf.save(`Informe_POA_${currentYear}_${activeTab === 'general' ? 'General' : `T${activeTab}`}.pdf`);
      toast({ title: 'PDF Descargado', description: 'El informe se ha guardado correctamente.' });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo generar el PDF. Intente de nuevo.' });
    } finally {
      setIsLoading(false);
    }
  };



  if (isLoading || (activeTab !== 'general' && !quarterData) || (activeTab === 'general' && !annualData)) return (
      <div className="space-y-6">
        <div className="flex items-center justify-between no-print">
            <div>
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-4 w-80 mt-2" />
            </div>
            <div className="flex items-center gap-2">
                <Skeleton className="h-9 w-32" />
                <Skeleton className="h-9 w-32" />
            </div>
        </div>
        <Skeleton className="h-10 w-full" />
        <div className="space-y-6">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
  );

  return (
    <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between no-print">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Informe de Monitoreo de POA</h1>
                <p className="text-muted-foreground">
                    Seleccione un periodo para ver y descargar el informe de progreso.
                </p>
            </div>
            <div className="flex items-center gap-2">
                <Button onClick={handlePrint} variant="outline" disabled={isLoading}>
                    <Printer className="mr-2 h-4 w-4" />
                    Imprimir Informe
                </Button>
                <Button onClick={handleDownloadPdf} variant="outline" disabled={isLoading}>
                    <Download className="mr-2 h-4 w-4" />
                    Descargar PDF
                </Button>
                <Button asChild variant="outline">
                    <Link href="/poa-monitoring">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Volver al Monitoreo
                    </Link>
                </Button>
            </div>
        </div>
        
        <Tabs defaultValue="1" className="w-full no-print" onValueChange={(value) => setActiveTab(value as TabId)}>
            <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="1">Trimestre 1</TabsTrigger>
                <TabsTrigger value="2">Trimestre 2</TabsTrigger>
                <TabsTrigger value="3">Trimestre 3</TabsTrigger>
                <TabsTrigger value="4">Trimestre 4</TabsTrigger>
                <TabsTrigger value="general">Informe General</TabsTrigger>
            </TabsList>
            <div id="report-visible-content" className="mt-6">
                {activeTab === 'general' 
                    ? (annualData && <PoaReportLayout quarterData={annualData} areas={areas} projects={projects} isPrinting={false} sortedProjectProgress={sortedProjectProgress}/>)
                    : (quarterData && <PoaReportLayout quarterData={quarterData} areas={areas} projects={projects} isPrinting={false} sortedProjectProgress={sortedProjectProgress} />)
                }
            </div>
        </Tabs>
    </div>
  );
}

