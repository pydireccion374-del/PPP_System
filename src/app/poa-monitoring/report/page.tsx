
'use client';

import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Printer } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getPoaMonitoringData, getProjects } from '@/lib/data';
import type { Project, SubProduct, PoaMonitoringData, QuarterlyData } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { MinistryLogo } from '@/components/ministry-logo';
import { Skeleton } from '@/components/ui/skeleton';
import { Bar, BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { cn } from '@/lib/utils';
import { q1Data, q2Data } from '@/lib/poa-data';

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

  const quarterData = useMemo(() => {
    if (isLoading) return null;

    const quarterSubProducts = projects.flatMap(p => 
        (p.subProducts?.length ? p.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct])
        .map(sp => ({
            project: p,
            subProduct: sp,
            data: monitoringData[`${p.id}-${sp.id}`]?.[activeTab]
        }))
    ).filter(item => item.data && (item.data.programmed > 0 || item.data.executed > 0));

    const totalProgrammedGoals = quarterSubProducts.filter(item => item.data.programmed > 0).length;
    const extraExecutedGoals = quarterSubProducts.filter(item => item.data.programmed === 0 && item.data.executed > 0).length;
    
    const allGoalsInQuarter = totalProgrammedGoals + extraExecutedGoals;

    let highComplianceProgrammed = 0;
    let highComplianceNonProgrammed = 0;
    let mediumComplianceProgrammed = 0;
    let lowComplianceProgrammed = 0;

    quarterSubProducts.forEach(item => {
        const { programmed, executed } = item.data;
        let percentage = 0;
        const isProgrammed = programmed > 0;
        
        if (isProgrammed) {
            percentage = (executed / programmed) * 100;
        } else if (executed > 0) {
            percentage = 100; // Extra goals count as 100%
        }

        if (percentage >= 85) {
            if (isProgrammed) highComplianceProgrammed++;
            else highComplianceNonProgrammed++;
        } else if (percentage >= 60) {
            if (isProgrammed) mediumComplianceProgrammed++;
        } else {
            if (isProgrammed) lowComplianceProgrammed++;
        }
    });

    const highComplianceCount = highComplianceProgrammed + highComplianceNonProgrammed;
    const mediumComplianceCount = mediumComplianceProgrammed;
    const lowComplianceCount = lowComplianceProgrammed;

    const highCompliancePercentage = allGoalsInQuarter > 0 ? (highComplianceCount / allGoalsInQuarter) * 100 : 0;
    const mediumCompliancePercentage = allGoalsInQuarter > 0 ? (mediumComplianceCount / allGoalsInQuarter) * 100 : 0;
    const lowCompliancePercentage = allGoalsInQuarter > 0 ? (lowComplianceCount / allGoalsInQuarter) * 100 : 0;

    const projectStatusMap = new Map<string, QuarterlyData['status']>();
    projects.forEach(project => {
        const subProducts = project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
        const statuses = subProducts
            .map(sp => monitoringData[`${project.id}-${sp.id}`]?.[activeTab]?.status)
            .filter((s): s is QuarterlyData['status'] => !!s);

        let projectStatus: QuarterlyData['status'] = 'Sin Avance';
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
        totalProgrammedGoals,
        extraExecutedGoals,
        totalProjects: projects.length,
        totalSubProducts: projects.flatMap(p => p.subProducts ?? []).length,
        completedProjectsCount,
        inProgressProjectsCount,
        positiveProgressProjects,
        highComplianceProgrammed,
        highComplianceNonProgrammed,
        mediumComplianceProgrammed,
        lowComplianceProgrammed,
        highCompliancePercentage,
        mediumCompliancePercentage,
        lowCompliancePercentage,
        allGoalsInQuarter
    };
  }, [activeTab, projects, monitoringData, isLoading]);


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
        h1, h2, h3, p, div, span, th, td, strong, label, li { color: black !important; }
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
        .formula-container { display: flex; align-items: center; justify-content: center; margin: 1rem 0; }
        .formula { font-style: italic; }
        .formula-fraction { display: inline-block; text-align: center; vertical-align: middle; margin: 0 0.5rem; }
        .formula-numerator { border-bottom: 1px solid black; padding: 0 0.5rem; }
        .formula-denominator { padding: 0 0.5rem; }
        .semaforo-table { width: 60%; margin-left: auto; margin-right: auto; border-collapse: collapse; }
        .semaforo-table th, .semaforo-table td { border: 1px solid black; text-align: center; padding: 0.25rem; }
        .semaforo-table th { background-color: #0D2D50 !important; color: white !important; font-weight: bold; }
        .semaforo-legend { width: 2rem; height: 1rem; display: inline-block; border: 1px solid #ccc; }
        .analysis-table { width: 80%; margin-left: auto; margin-right: auto; border-collapse: collapse; margin-top: 1rem; margin-bottom: 1rem; }
        .analysis-table th, .analysis-table td { border: 1px solid black; text-align: center; padding: 0.25rem; }
        .analysis-table th { background-color: #0D2D50 !important; color: white !important; font-weight: bold; }
        .analysis-table .bg-green-cell { background-color: #2ca02c !important; color: white !important; }
        .analysis-table .bg-yellow-cell { background-color: #ffdd57 !important; color: black !important; }
        .analysis-table .bg-red-cell { background-color: #d62728 !important; color: white !important; }
        .recharts-responsive-container { width: 100% !important; height: 100% !important; }
        .recharts-surface { overflow: visible; }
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
                    const filteredSubProducts = subProducts.filter(sp => {
                      const data = monitoringData[`${project.id}-${sp.id}`]?.[quarter];
                      return data && (data.programmed > 0 || data.executed > 0);
                    });

                    if (filteredSubProducts.length === 0) return null;

                    return filteredSubProducts.map((sp, index) => {
                        const key = `${project.id}-${sp.id}`;
                        const data = monitoringData[key]?.[quarter];
                        if (!data) return null;

                        let executionPercentage = 0;
                        if (data.programmed > 0) {
                            executionPercentage = Math.round((data.executed / data.programmed) * 100);
                        } else if (data.executed > 0) {
                            executionPercentage = 100;
                        }

                        return (
                            <TableRow key={key}>
                                {index === 0 && <TableCell rowSpan={filteredSubProducts.length} className="align-top font-medium">{project.name}</TableCell>}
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

  const ExecutiveSummary = ({ quarter }: { quarter: Quarter }) => {
    if (!quarterData) return <Skeleton className="h-64 w-full" />;

    return (
        <div className="report-section mb-4">
            <h3 className="font-bold text-base mb-2 text-center">RESUMEN EJECUTIVO</h3>
            <p>
                El presente informe de monitoreo del Plan Operativo Anual (POA) evalúa la ejecución de metas programadas por
                las distintas áreas del Ministerio de Cultura (MINC) durante el <strong>Trimestre {quarter} de {currentYear}</strong>.
            </p>
            <p>
                Para este período, se establecieron un total de <strong>{quarterData.totalProgrammedGoals}</strong> metas programadas en el POA. 
                Adicionalmente, se destaca la ejecución de <strong>{quarterData.extraExecutedGoals}</strong> metas no previstas, 
                demostrando una gestión proactiva.
            </p>
            <p>
                Del total de <strong>{quarterData.totalProjects}</strong> proyectos, al cierre del trimestre, <strong>{quarterData.completedProjectsCount}</strong> han sido completados y <strong>{quarterData.inProgressProjectsCount}</strong> se encuentran en ejecución.
                A continuación, se destacan los proyectos que han presentado un avance positivo durante este período:
            </p>
            {quarterData.positiveProgressProjects.length > 0 ? (
                 <ul className="project-list">
                    {quarterData.positiveProgressProjects.map(name => <li key={name}>{name}</li>)}
                </ul>
            ) : (
                <p className="text-center font-medium mt-4">No hay proyectos con avance positivo para destacar en este trimestre.</p>
            )}
        </div>
    );
  }

    const MethodologySection = () => (
        <div className="report-section">
            <h3 className="font-bold text-base mb-2 text-center">ASPECTOS METODOLÓGICOS</h3>
             <p>
                Para evaluar el segundo trimestre del POA, la Dirección de Planificación y Desarrollo solicitó a
                todas las áreas responsables de los resultados institucionales que presentaran sus reportes de
                ejecución, tanto de actividades programadas como no programadas. Este insumo permitió valorar
                el cumplimiento de metas y los productos entregados.
            </p>
            <p>
                Los reportes consolidados en este informe fueron analizados comparando lo planificado frente a
                lo ejecutado, utilizando para el cálculo el monto trimestral programado y aplicando el método que
                se detalla a continuación:
            </p>
             <div className="formula-container flex items-center justify-center my-4">
                <span className="formula text-sm italic">%Ejecución =</span>
                <div className="formula-fraction text-sm inline-block text-center align-middle mx-2">
                    <span className="formula-numerator border-b border-black px-2">total de metas cumplidas</span>
                    <span className="formula-denominator px-2">total de metas programadas</span>
                </div>
                <span className="formula text-sm italic">x 100</span>
            </div>
            <p>
                Un valor de cero (0) en 'Metas Programadas' indica que no hubo planificación para ese producto en el trimestre correspondiente.
            </p>
             <table className="semaforo-table my-4 w-[60%] mx-auto border-collapse">
                <caption className="font-bold mb-2">Tabla 1: Rango de semaforización</caption>
                <thead>
                    <tr className="bg-primary/10">
                        <th className="border p-1 text-center font-bold">Rango de puntuación</th>
                        <th className="border p-1 text-center font-bold">Nivel de cumplimiento</th>
                        <th className="border p-1 text-center font-bold">Leyenda</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className="border p-1 text-center">85% a 100%</td>
                        <td className="border p-1 text-center">Alto</td>
                        <td className="border p-1 text-center"><div className="semaforo-legend h-4 w-8 mx-auto" style={{backgroundColor: '#2ca02c'}}></div></td>
                    </tr>
                     <tr>
                        <td className="border p-1 text-center">60% a 84%</td>
                        <td className="border p-1 text-center">Medio</td>
                        <td className="border p-1 text-center"><div className="semaforo-legend h-4 w-8 mx-auto" style={{backgroundColor: '#ffdd57'}}></div></td>
                    </tr>
                     <tr>
                        <td className="border p-1 text-center">0% a 59%</td>
                        <td className="border p-1 text-center">Bajo</td>
                        <td className="border p-1 text-center"><div className="semaforo-legend h-4 w-8 mx-auto" style={{backgroundColor: '#d62728'}}></div></td>
                    </tr>
                </tbody>
            </table>
        </div>
    );

  const PoaComplianceAnalysis = ({ quarter }: { quarter: Quarter }) => {
    if (!quarterData) return <Skeleton className="h-64 w-full" />;

    const barChartData = [
        { name: '85% a 100%', value: quarterData.highCompliancePercentage, color: '#2ca02c' },
        { name: '60% a 84%', value: quarterData.mediumCompliancePercentage, color: '#ffdd57' },
        { name: '0% a 59%', value: quarterData.lowCompliancePercentage, color: '#d62728' },
    ];
    
    return (
        <div className="report-section">
            <h3 className="font-bold text-base mb-2 text-center">ANÁLISIS GENERAL DEL CUMPLIMIENTO DEL POA</h3>
            <p>
                Del total de <strong>{quarterData.totalProjects}</strong> proyectos contemplados en el Plan Anual Operativo (POA) para el año {currentYear},
                fueron programadas <strong>{quarterData.totalProgrammedGoals}</strong> metas específicamente para el tramo del Trimestre {quarter}.
                Además, se ejecutaron <strong>{quarterData.extraExecutedGoals}</strong> metas adicionales no previstas inicialmente.
            </p>
            <p>
                Hasta la fecha, el <strong>{quarterData.highCompliancePercentage.toFixed(2)}%</strong> de las metas planificadas y no planificadas para
                el trimestre se ha cumplido en un nivel alto (entre el 85% y el 100%), mientras que un <strong>{quarterData.mediumCompliancePercentage.toFixed(2)}%</strong> presenta
                un cumplimiento medio (entre el 60% y el 84%) y el restante <strong>{quarterData.lowCompliancePercentage.toFixed(2)}%</strong> muestra un nivel bajo de
                avance (entre el 0% y el 59%).
            </p>

            <div className="mt-4">
                <p className='text-center text-sm font-bold mb-2'>Tabla 2: Metas programadas y no programadas con su porcentaje de ejecución</p>
                <table className="analysis-table w-[80%] mx-auto border-collapse mt-4 mb-4">
                     <thead>
                        <tr className="bg-primary/10">
                            <th className="border p-1 text-center font-bold" rowSpan={2}>Rango de puntuación</th>
                            <th className="border p-1 text-center font-bold" colSpan={2}>Metas</th>
                            <th className="border p-1 text-center font-bold" rowSpan={2}>% Ejecución</th>
                        </tr>
                         <tr className="bg-primary/10">
                            <th className="border p-1 text-center font-bold">Programadas</th>
                            <th className="border p-1 text-center font-bold">No programadas</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className="border p-1 text-center">85% a 100%</td>
                            <td className="border p-1 text-center">{quarterData.highComplianceProgrammed}</td>
                            <td className="border p-1 text-center">{quarterData.highComplianceNonProgrammed}</td>
                            <td className="border p-1 text-center bg-green-500/80 text-white font-bold">{quarterData.highCompliancePercentage.toFixed(2)}%</td>
                        </tr>
                         <tr>
                            <td className="border p-1 text-center">60% a 84%</td>
                            <td className="border p-1 text-center">{quarterData.mediumComplianceProgrammed}</td>
                            <td className="border p-1 text-center">0</td>
                            <td className="border p-1 text-center bg-yellow-500/80 text-black font-bold">{quarterData.mediumCompliancePercentage.toFixed(2)}%</td>
                        </tr>
                         <tr>
                            <td className="border p-1 text-center">0% a 59%</td>
                            <td className="border p-1 text-center">{quarterData.lowComplianceProgrammed}</td>
                            <td className="border p-1 text-center">0</td>
                            <td className="border p-1 text-center bg-red-500/80 text-white font-bold">{quarterData.lowCompliancePercentage.toFixed(2)}%</td>
                        </tr>
                    </tbody>
                    <tfoot>
                        <tr className="font-bold bg-primary/10">
                            <td className="border p-1 text-center">Totales</td>
                            <td className="border p-1 text-center">{quarterData.totalProgrammedGoals}</td>
                            <td className="border p-1 text-center">{quarterData.extraExecutedGoals}</td>
                            <td className="border p-1 text-center">{(quarterData.highCompliancePercentage + quarterData.mediumCompliancePercentage + quarterData.lowCompliancePercentage).toFixed(2)}%</td>
                        </tr>
                    </tfoot>
                </table>

                <div className="mt-8 h-80">
                    <p className='text-center text-sm font-bold mb-2'>Ilustración 1: Porcentaje de ejecución general por rango de puntuación</p>
                    <ResponsiveContainer width="100%" height="100%">
                         <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                            <YAxis tickFormatter={(value) => `${value.toFixed(0)}%`} tick={{ fontSize: 10 }} />
                            <Tooltip formatter={(value: number) => `${value.toFixed(2)}%`} />
                            <Bar dataKey="value" fill="#8884d8">
                                {barChartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
  };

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
            <ExecutiveSummary quarter={quarter} />
            <div className="page-break"></div>
            <MethodologySection />
             <div className="page-break"></div>
            <PoaComplianceAnalysis quarter={quarter} />
            <div className="page-break"></div>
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
                 <Card>
                    <CardHeader><CardTitle>Resumen Ejecutivo - Trimestre 1</CardTitle></CardHeader>
                    <CardContent><ExecutiveSummary quarter="1" /></CardContent>
                </Card>
                <Card className="mt-4">
                    <CardHeader><CardTitle>Aspectos Metodológicos</CardTitle></CardHeader>
                    <CardContent><MethodologySection /></CardContent>
                </Card>
                 <Card className="mt-4">
                    <CardHeader><CardTitle>Análisis de Cumplimiento - Trimestre 1</CardTitle></CardHeader>
                    <CardContent><PoaComplianceAnalysis quarter="1" /></CardContent>
                </Card>
                <Card className="mt-4"><CardHeader><CardTitle>Detalle de Metas - Trimestre 1</CardTitle></CardHeader><CardContent className="p-4">{renderReportContent('1')}</CardContent></Card>
            </TabsContent>
            <TabsContent value="2">
                <Card>
                    <CardHeader><CardTitle>Resumen Ejecutivo - Trimestre 2</CardTitle></CardHeader>
                    <CardContent><ExecutiveSummary quarter="2" /></CardContent>
                </Card>
                 <Card className="mt-4">
                    <CardHeader><CardTitle>Aspectos Metodológicos</CardTitle></CardHeader>
                    <CardContent><MethodologySection /></CardContent>
                </Card>
                 <Card className="mt-4">
                    <CardHeader><CardTitle>Análisis de Cumplimiento - Trimestre 2</CardTitle></CardHeader>
                    <CardContent><PoaComplianceAnalysis quarter="2" /></CardContent>
                </Card>
                <Card className="mt-4"><CardHeader><CardTitle>Detalle de Metas - Trimestre 2</CardTitle></CardHeader><CardContent className="p-4">{renderReportContent('2')}</CardContent></Card>
            </TabsContent>
            <TabsContent value="3">
                 <Card>
                    <CardHeader><CardTitle>Resumen Ejecutivo - Trimestre 3</CardTitle></CardHeader>
                    <CardContent><ExecutiveSummary quarter="3" /></CardContent>
                </Card>
                 <Card className="mt-4">
                    <CardHeader><CardTitle>Aspectos Metodológicos</CardTitle></CardHeader>
                    <CardContent><MethodologySection /></CardContent>
                </Card>
                 <Card className="mt-4">
                    <CardHeader><CardTitle>Análisis de Cumplimiento - Trimestre 3</CardTitle></CardHeader>
                    <CardContent><PoaComplianceAnalysis quarter="3" /></CardContent>
                </Card>
                <Card className="mt-4"><CardHeader><CardTitle>Detalle de Metas - Trimestre 3</CardTitle></CardHeader><CardContent className="p-4">{renderReportContent('3')}</CardContent></Card>
            </TabsContent>
            <TabsContent value="4">
                 <Card>
                    <CardHeader><CardTitle>Resumen Ejecutivo - Trimestre 4</CardTitle></CardHeader>
                    <CardContent><ExecutiveSummary quarter="4" /></CardContent>
                </Card>
                 <Card className="mt-4">
                    <CardHeader><CardTitle>Aspectos Metodológicos</CardTitle></CardHeader>
                    <CardContent><MethodologySection /></CardContent>
                </Card>
                 <Card className="mt-4">
                    <CardHeader><CardTitle>Análisis de Cumplimiento - Trimestre 4</CardTitle></CardHeader>
                    <CardContent><PoaComplianceAnalysis quarter="4" /></CardContent>
                </Card>
                <Card className="mt-4"><CardHeader><CardTitle>Detalle de Metas - Trimestre 4</CardTitle></CardHeader><CardContent className="p-4">{renderReportContent('4')}</CardContent></Card>
            </TabsContent>
        </Tabs>

        {/* Hidden content for printing */}
        <div id="print-content-wrapper" className="hidden">
            <PrintLayout quarter={activeTab} />
        </div>
    </div>
  );
}
