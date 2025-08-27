
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Printer, FileText, FileDown } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getPoaMonitoringData, getProjects, getAreas } from '@/lib/data';
import type { Project, SubProduct, PoaMonitoringData, QuarterData, AreaDetails } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { q1Data, q2Data } from '@/lib/poa-data';
import { PoaReportLayout } from '@/components/poa-report-layout';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { generateWordDocumentAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

type Quarter = '1' | '2' | '3' | '4';

export default function PoaReportPage() {
  const [activeTab, setActiveTab] = useState<Quarter>('1');
  const [projects, setProjects] = useState<Project[]>([]);
  const [areas, setAreas] = useState<AreaDetails[]>([]);
  const [monitoringData, setMonitoringData] = useState<Record<string, PoaMonitoringData['quarters']>>({});
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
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

        const monitoringMap = new Map(fetchedMonitoringData.map(d => [`${d.projectId}-${d.subProductId}-${d.year}`, d.quarters]));
        const initialData: Record<string, PoaMonitoringData['quarters']> = {};
        
        fetchedProjects.forEach(project => {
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

    const getPrintStyles = () => `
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
      th { background-color: #0D2D50 !important; color: white !important; font-weight: bold; }
      caption { caption-side: bottom; font-size: 8pt; color: #555; margin-top: 4px; text-align: center; }
      h1, h2, h3, h4, p, div, span, td, strong, label, li { color: black !important; }
      .font-artifex { font-family: 'Artifex-CF', serif; }
      .font-bold { font-weight: bold; }
      .font-extralight { font-weight: 200; }
      .font-medium { font-weight: 500; }
      .text-center { text-align: center; }
      .text-right { text-align: right; }
      .text-justify { text-align: justify; }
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
      .report-section { border: none !important; box-shadow: none !important; padding: 0 !important; }
      .report-section p, .report-section li { margin-bottom: 0.5rem; }
      .project-list { column-count: 2; column-gap: 2rem; list-style-position: inside; padding-left: 0; }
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
  `;

  const handlePrint = () => {
    const printContent = document.getElementById('print-content-wrapper');
    if (!printContent) return;

    const printWindow = window.open('', '', 'height=800,width=800');
    if (!printWindow) return;

    printWindow.document.write('<html><head><title>Informe Trimestral de POA</title>');
    printWindow.document.write(`<style>${getPrintStyles()}</style>`);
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
  
    const handleDownloadPdf = async () => {
        const input = document.getElementById('print-content-wrapper');
        if (!input) return;

        toast({ title: 'Generando PDF', description: 'Por favor, espere mientras se crea el documento.' });
        
        // Temporarily make the element visible for capturing
        input.style.display = 'block';
        input.style.position = 'absolute';
        input.style.left = '-9999px';
        input.style.top = '0';
        input.style.width = '21.59cm'; // Letter width
        
        try {
            const canvas = await html2canvas(input, {
                scale: 2,
                useCORS: true,
                onclone: (document) => {
                    const style = document.createElement('style');
                    style.innerHTML = getPrintStyles();
                    document.head.appendChild(style);
                }
            });
            
            const imgData = canvas.toDataURL('image/png');
            if (!imgData || imgData === 'data:,') {
              throw new Error("Fallo al generar la imagen desde el lienzo.");
            }

            const pdf = new jsPDF('p', 'mm', 'letter');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            const ratio = pdfWidth / canvasWidth;
            const imgHeight = canvasHeight * ratio;
            let heightLeft = imgHeight;
            let position = 0;
            
            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
            heightLeft -= pdfHeight;

            while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
                heightLeft -= pdfHeight;
            }

            pdf.save(`informe_poa_trimestre_${activeTab}_${currentYear}.pdf`);
            toast({ title: 'PDF Generado', description: 'El informe se ha descargado correctamente.' });
        } catch (error: any) {
            console.error("Fallo al generar el PDF:", error);
            toast({
                variant: 'destructive',
                title: 'Error al generar PDF',
                description: error.message || "No se pudo generar el documento PDF.",
            });
        } finally {
             // Hide the element again
            input.style.display = 'none';
            input.style.position = '';
            input.style.left = '';
            input.style.width = '';
        }
    };
    
    const handleDownloadWord = async () => {
        const printContent = document.getElementById('print-content-wrapper');
        if (!printContent) return;

        toast({ title: 'Generando Documento', description: 'Por favor, espere mientras se crea el archivo de Word.' });

        const result = await generateWordDocumentAction(printContent.innerHTML, getPrintStyles());

        if (result.success && result.data) {
            const blob = new Blob([Buffer.from(result.data, 'base64')], {
                type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `informe_poa_trimestre_${activeTab}_${currentYear}.docx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
            toast({ title: 'Descarga Completa', description: 'El documento de Word se ha descargado correctamente.' });
        } else {
            toast({
                variant: 'destructive',
                title: 'Error en la Descarga',
                description: result.error || 'No se pudo generar el documento de Word.',
            });
        }
    };


  if (isLoading || !quarterData) return (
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
                <h1 className="text-2xl font-bold tracking-tight">Informe Trimestral de POA</h1>
                <p className="text-muted-foreground">
                    Seleccione un trimestre para ver y descargar el informe de progreso.
                </p>
            </div>
            <div className="flex items-center gap-2">
                <Button onClick={handleDownloadPdf} variant="outline" disabled={isLoading}>
                    <FileDown className="mr-2 h-4 w-4" />
                    Descargar PDF
                </Button>
                <Button onClick={handleDownloadWord} variant="outline" disabled={isLoading}>
                    <FileText className="mr-2 h-4 w-4" />
                    Descargar Word
                </Button>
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
                 <PoaReportLayout quarterData={quarterData} areas={areas} projects={projects} />
            </div>
        </Tabs>
        
        <div id="print-content-wrapper" className="hidden">
            <PoaReportLayout quarterData={quarterData} areas={areas} projects={projects} isPrinting />
        </div>
    </div>
  );
}
