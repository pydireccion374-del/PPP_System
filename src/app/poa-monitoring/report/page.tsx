
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Printer } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getPoaMonitoringData, getProjects } from '@/lib/data';
import type { Project, SubProduct, PoaMonitoringData } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { MinistryLogo } from '@/components/ministry-logo';
import { Skeleton } from '@/components/ui/skeleton';

type Quarter = '1' | '2' | '3' | '4';

export default function PoaReportPage() {
  const [activeTab, setActiveTab] = useState<Quarter>('1');
  const [projects, setProjects] = useState<Project[]>([]);
  const [monitoringData, setMonitoringData] = useState<Record<string, PoaMonitoringData['quarters']>>({});
  const [isLoading, setIsLoading] = useState(true);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    async function fetchData() {
        setIsLoading(true);
        const [fetchedProjects, fetchedMonitoringData] = await Promise.all([
            getProjects(),
            getPoaMonitoringData(currentYear),
        ]);
        setProjects(fetchedProjects);

        const monitoringMap = new Map(fetchedMonitoringData.map(d => [`${d.projectId}-${d.subProductId}`, d.quarters]));
        const initialData: Record<string, PoaMonitoringData['quarters']> = {};

        fetchedProjects.forEach(project => {
            const products = (project.subProducts && project.subProducts.length > 0)
                ? project.subProducts
                : [{ id: 'default', name: 'N/A' } as SubProduct];
            
            products.forEach(sp => {
                const key = `${project.id}-${sp.id}`;
                initialData[key] = monitoringMap.get(key) ?? {
                    '1': { programmed: 0, executed: 0, status: 'Sin Avance' },
                    '2': { programmed: 0, executed: 0, status: 'Sin Avance' },
                    '3': { programmed: 0, executed: 0, status: 'Sin Avance' },
                    '4': { programmed: 0, executed: 0, status: 'Sin Avance' },
                };
            });
        });
        
        setMonitoringData(initialData);
        setIsLoading(false);
    }
    fetchData();
  }, [currentYear]);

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
        h1, h2, p, div, span, th, td, strong, label { color: black !important; }
        .font-artifex { font-family: 'Artifex-CF', serif; }
        .font-bold { font-weight: bold; }
        .font-extralight { font-weight: 200; }
        .font-medium { font-weight: 500; }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .text-lg { font-size: 1.25rem; }
        .flex { display: flex; }
        .flex-col { flex-direction: column; }
        .items-center { align-items: center; }
        .justify-center { justify-content: center; }
        .h-24 { height: 6rem; }
        .w-24 { width: 6rem; }
        .mt-2 { margin-top: 0.5rem; }
        .mt-4 { margin-top: 1rem; }
        .my-1 { margin-top: 0.25rem; margin-bottom: 0.25rem; }
        .p-2 { padding: 0.5rem; }
        .ministry-logo-print path { fill: #0D2D50; }
        .ministry-logo-print hr { border-color: #8D1C3D; border-top-width: 2px; }
        .ministry-logo-print p:last-child { color: #8D1C3D; }
        .no-print { display: none; }
        .page-break { page-break-before: always; }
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

  const renderReportContent = (quarter: Quarter) => {
    if (isLoading) {
        return <Skeleton className="h-96 w-full" />;
    }
    
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Proyecto</TableHead>
                    <TableHead>Sub-Producto</TableHead>
                    <TableHead>Unidad de Medida</TableHead>
                    <TableHead className="text-center">Meta Programada</TableHead>
                    <TableHead className="text-center">Meta Ejecutada</TableHead>
                    <TableHead className="text-center">% Ejecución</TableHead>
                    <TableHead>Estado</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {projects.map(project => {
                    const subProducts = project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
                    return subProducts.map((sp, index) => {
                        const key = `${project.id}-${sp.id}`;
                        const data = monitoringData[key]?.[quarter];
                        if (!data || data.programmed === 0 && data.executed === 0) return null;

                        let executionPercentage = 0;
                        if (data.programmed > 0) {
                            executionPercentage = Math.round((data.executed / data.programmed) * 100);
                        } else if (data.executed > 0) {
                            executionPercentage = 100;
                        }

                        return (
                            <TableRow key={key}>
                                {index === 0 && <TableCell rowSpan={subProducts.length} className="align-top font-medium">{project.name}</TableCell>}
                                <TableCell>{sp.name || 'N/A'}</TableCell>
                                <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                                <TableCell className="text-center">{data.programmed}</TableCell>
                                <TableCell className="text-center">{data.executed}</TableCell>
                                <TableCell className="text-center">
                                    <div className="flex items-center justify-center gap-2">
                                      <span>{executionPercentage}%</span>
                                      <Progress value={executionPercentage} className="w-20" />
                                    </div>
                                </TableCell>
                                <TableCell className={getStatusColor(data.status)}>{data.status}</TableCell>
                            </TableRow>
                        )
                    });
                })}
            </TableBody>
        </Table>
    )
  }

  const PrintLayout = ({ quarter }: { quarter: Quarter }) => (
    <div className="print-container">
        <header className="mb-4">
           <div className="flex flex-col items-center justify-center p-2 text-center ministry-logo-print">
            <MinistryLogo className="h-24 w-24" />
            <div className="flex flex-col items-center mt-2">
                <p className="font-artifex font-extralight" style={{ fontSize: '10px', letterSpacing: '0.15em' }}>GOBIERNO DE LA</p>
                <p className="font-artifex font-medium" style={{ fontSize: '12px', letterSpacing: '0.15em' }}>REPÚBLICA DOMINICANA</p>
                <hr className="w-16 my-1" />
                <p className="font-artifex font-medium" style={{ fontSize: '12px', letterSpacing: '0.1em' }}>MINISTERIO DE CULTURA</p>
            </div>
           </div>
            <div className="mt-4">
                <h1 className="font-bold text-lg text-center">Informe de Seguimiento del Plan Operativo Anual (POA)</h1>
                <h2 className="text-center font-bold">Trimestre {quarter}, {currentYear}</h2>
            </div>
        </header>
        <main>
            {renderReportContent(quarter)}
        </main>
    </div>
  );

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
                <Button onClick={handlePrint} variant="outline">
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
            <TabsContent value="1">
                <Card><CardContent className="p-4">{renderReportContent('1')}</CardContent></Card>
            </TabsContent>
            <TabsContent value="2">
                <Card><CardContent className="p-4">{renderReportContent('2')}</CardContent></Card>
            </TabsContent>
            <TabsContent value="3">
                <Card><CardContent className="p-4">{renderReportContent('3')}</CardContent></Card>
            </TabsContent>
            <TabsContent value="4">
                <Card><CardContent className="p-4">{renderReportContent('4')}</CardContent></Card>
            </TabsContent>
        </Tabs>

        {/* Hidden content for printing */}
        <div id="print-content-wrapper" className="hidden">
            <PrintLayout quarter={activeTab} />
        </div>
    </div>
  );
}
