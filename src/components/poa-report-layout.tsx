
'use client';

import React from 'react';
import { MinistryLogo } from '@/components/ministry-logo';
import { Bar, BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid, Legend, LabelList } from 'recharts';
import type { QuarterData as ReportQuarterData, AreaComplianceData, Project, AreaDetails, SubProduct, PoaMonitoringData, QuarterlyData } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Progress } from './ui/progress';
import { cn } from '@/lib/utils';
import Image from 'next/image';

type Quarter = '1' | '2' | '3' | '4' | 'annual';


const CoverPage = ({ quarterData, isPrinting }: { quarterData: ReportQuarterData, isPrinting?: boolean }) => {
    const getMonthRange = (quarter: '1' | '2' | '3' | '4') => {
        switch (quarter) {
            case '1': return 'enero - marzo';
            case '2': return 'abril - junio';
            case '3': return 'julio - septiembre';
            case '4': return 'octubre - diciembre';
        }
    };

    const getElaborationMonth = (quarter: '1' | '2' | '3' | '4') => {
        switch (quarter) {
            case '1': return 'abril';
            case '2': return 'julio';
            case '3': return 'octubre';
            case '4': return 'enero'; // of next year
        }
    };
    
    const elaborationYear = (quarterData.quarter !== 'annual' && quarterData.quarter === '4') ? quarterData.year + 1 : quarterData.year;

    return (
        <div className="cover-page-print-only flex flex-col justify-between" style={{ height: '25cm' }}>
            <div className="flex-grow flex flex-col items-center justify-center text-center">
                
                <Image src="/logo/thumbnail_image001.png" alt="Logo Ministerio de Cultura" width={200} height={128} className="h-32 w-auto mb-16" />
                
                <div className="text-[12px] font-bold font-mono tracking-wide space-y-2">
                    <p>INFORME DE MONITOREO Y EVALUACIÓN DEL</p>
                    <p>PLAN OPERATIVO ANUAL (POA)</p>
                    <p className="mt-4 capitalize">{quarterData.quarter !== 'annual' ? `${getMonthRange(quarterData.quarter)} ${quarterData.year}` : `Año ${quarterData.year}`}</p>
                </div>
            </div>

            <div className="flex-shrink-0 text-center text-[12px] font-sans">
                <div className="mb-24 space-y-1">
                    <p className="font-bold">Elaborado por:</p>
                    <p>Dirección de Planificación y Desarrollo</p>
                    <p>Departamento Formulación, Monitoreo y Evaluación de</p>
                    <p>Planes, Programas y Proyectos</p>
                </div>

                <div className="mt-32">
                    <p>Santo Domingo, D. N.</p>
                    <p className="capitalize">{quarterData.quarter !== 'annual' ? `${getElaborationMonth(quarterData.quarter)} ${elaborationYear}` : `${elaborationYear}`}</p>
                </div>
            </div>
        </div>
    )
}

const TableOfContents = () => (
    <div className="report-section">
        <h3 className="font-bold text-lg mb-4 text-left">Índice</h3>
        <ul className="space-y-2 text-sm list-none p-0">
            <li className="flex justify-between"><span>1. Resumen Ejecutivo</span><span>1</span></li>
            <li className="flex justify-between"><span>2. Marco Institucional</span><span>2</span></li>
            <li className="flex justify-between"><span>3. Ejes Estratégicos</span><span>3</span></li>
            <li className="flex justify-between"><span>4. Aspectos Metodológicos</span><span>4</span></li>
            <li className="flex justify-between"><span>5. Análisis General del Cumplimiento del POA</span><span>5</span></li>
            <li className="flex justify-between"><span className="pl-4">5.1 Áreas Misionales</span><span>5</span></li>
            <li className="flex justify-between"><span className="pl-4">5.2 Áreas Transversales</span><span>6</span></li>
            <li className="flex justify-between"><span>6. Desempeño por Área</span><span>7</span></li>
            <li className="flex justify-between"><span>7. Matrices de Levantamiento de Actividades Trimestrales</span><span>8</span></li>
        </ul>
    </div>
);

const ExecutiveSummary = ({ quarterData }: { quarterData: ReportQuarterData }) => {
    const totalMissionGoals = quarterData.mission.totalProgrammed;
    const totalTransversalGoals = quarterData.transversal.totalProgrammed;
    const isAnnual = (quarterData.quarter as string) === 'annual';
    const periodText = isAnnual ? `el año ${quarterData.year}` : `el Trimestre ${quarterData.quarter} de ${quarterData.year}`;
    const periodContext = isAnnual ? 'Para este año' : 'En el POA';

    return (
        <div className="report-section">
          <div className="space-y-4">
            <p className="text-justify indent-8">
                El presente informe de monitoreo del Plan Operativo Anual (POA) evalúa la ejecución de metas programadas por las áreas misionales y transversales del Ministerio de Cultura (MINC) durante {periodText}. 
                {periodContext}, las áreas establecieron un total de <strong>{quarterData.totalProgrammedGoals}</strong> metas programadas, ejecutándose además <strong>{quarterData.extraExecutedGoals}</strong> metas adicionales no previstas.
            </p>
            <p className="text-justify indent-8">
                Del total de <strong>{quarterData.totalProjects}</strong> proyectos programados, hasta la fecha <strong>{quarterData.completedProjectsCount}</strong> han sido completados y <strong>{quarterData.inProgressProjectsCount}</strong> se encuentran en ejecución.
                A continuación, se destacan aquellos que han presentado una ejecución positiva en este {isAnnual ? 'año' : 'trimestre'}:
            </p>
             {quarterData.positiveProgressProjects.length > 0 ? (
                <ul className="project-list list-disc pl-10 space-y-1 text-sm">
                    {quarterData.positiveProgressProjects.map(name => <li key={name}>{name}</li>)}
                </ul>
            ) : (
                <p className="text-center font-medium mt-4">No hay proyectos con ejecución positiva para destacar en este periodo.</p>
            )}
          </div>
        </div>
    );
};

const InstitutionalFrameworkSection = ({ isPrinting }: { isPrinting?: boolean }) => (
    <div className="report-section h-full">
        <div className="space-y-6">
            <div>
                <h4 className="font-bold text-sm mb-1 text-left">Misión</h4>
                <p className="text-justify my-1 text-sm">
                    Conducir el Sistema Nacional de Cultura, mediante la formulación y aplicación de políticas públicas, de manera eficiente, participativa, inclusiva y diversa, salvaguardando el patrimonio cultural, las manifestaciones creativas y los derechos culturales.
                </p>
            </div>
            <div>
                <h4 className="font-bold text-sm mb-1 text-left">Visión</h4>
                <p className="text-justify my-1 text-sm">
                    Ser una institución cohesionada, fortalecida, moderna, y eficaz que responda a los desafíos del desarrollo cultural sostenible a través de la participación de todos los sectores con iniciativas innovadoras y creativas que propicien la cultura como un ente de desarrollo.
                </p>
            </div>
        </div>
        <div className="mt-6">
            <h4 className="font-bold text-sm mb-2 text-left">Valores</h4>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-2 text-left text-sm">
                <li>Transparencia</li>
                <li>Compromiso</li>
                <li>Respeto</li>
                <li>Ética</li>
                <li>Calidad en el servicio</li>
                <li>Resiliencia</li>
                <li>Innovación</li>
            </ul>
        </div>
    </div>
);

const StrategicAxesSection = ({ isPrinting }: { isPrinting?: boolean }) => {
    const axes = [
        "Optimización de la Gestión Operativa y Administrativa en el Ministerio de Cultura y sus dependencias",
        "Promoción y Valoración de la Cultura Nacional",
        "Profesionalización y Desarrollo de las Industrias Culturales",
        "Generación de Conocimiento y Fortalecimiento del Análisis Cultural"
    ];

    return (
        <div className="report-section h-full">
            <div className="grid grid-cols-1 gap-4">
                {axes.map((text, index) => (
                    <div key={index} className="flex items-start gap-0">
                        <div className="strategic-axis-arrow mt-1">
                            {index + 1}
                        </div>
                        <div className="strategic-axis-text">
                            <p className="text-sm">{text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


const MethodologySection = () => (
    <div className="report-section">
      <div className="space-y-6">
         <p className="text-justify indent-8">
            Para evaluar el segundo trimestre del POA, la Dirección de Planificación y Desarrollo solicitó a
            todas las áreas responsables de los resultados institucionales que presentaran sus reportes de
            ejecución, tanto de actividades programadas como no programadas. Este insumo permitió valorar
            el cumplimiento de metas y los productos entregados.
        </p>
        <p className="text-justify indent-8">
            Los reportes consolidados en este informe fueron analizados comparando lo planificado frente a
            lo ejecutado, utilizando para el cálculo el monto trimestral programado y aplicando el método que
            se detalla a continuación:
        </p>
         <div className="formula-container">
            <span className="formula text-sm italic">%Ejecución =</span>
            <div className="formula-fraction">
                <span className="formula-numerator">total de metas cumplidas</span>
                <span className="formula-denominator">total de metas programadas</span>
            </div>
            <span className="formula text-sm italic">x 100</span>
        </div>
        <p className="text-justify indent-8">
           Un valor de N/A en 'Metas Programadas' indica que no hubo planificación para ese producto en el trimestre correspondiente.
        </p>
         <div className="flex justify-center my-6">
             <table className="semaforo-table w-full max-w-md border rounded-lg overflow-hidden">
                <caption className="font-bold mb-2 text-sm">Tabla 1: Rango de semaforización</caption>
                <thead className="bg-muted">
                    <tr>
                        <th className="p-2 text-center font-semibold">Rango de puntuación</th>
                        <th className="p-2 text-center font-semibold">Nivel de cumplimiento</th>
                        <th className="p-2 text-center font-semibold">Leyenda</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className="border p-2 text-center">85% - 100%</td>
                        <td className="border p-2 text-center">Alto</td>
                        <td className="border p-2 text-center">
                          <div className="semaforo-legend mx-auto" style={{ backgroundColor: '#2ca02c' }}></div>
                        </td>
                    </tr>
                     <tr>
                        <td className="border p-2 text-center">60% - 84%</td>
                        <td className="border p-2 text-center">Medio</td>
                        <td className="border p-2 text-center">
                          <div className="semaforo-legend mx-auto" style={{ backgroundColor: '#ffdd57' }}></div>
                        </td>
                    </tr>
                     <tr>
                        <td className="border p-2 text-center">0% - 59%</td>
                        <td className="border p-2 text-center">Bajo</td>
                        <td className="border p-2 text-center">
                          <div className="semaforo-legend mx-auto" style={{ backgroundColor: '#d62728' }}></div>
                        </td>
                    </tr>
                </tbody>
            </table>
         </div>
      </div>
    </div>
);

const AreaTypeAnalysis = ({ title, data, allProjects, year, type, quarter, isPrinting, sectionNumber }: { title: string, data: AreaComplianceData, allProjects: Project[], year: number, type: 'misional' | 'transversal', quarter: Quarter, isPrinting?: boolean, sectionNumber: string }) => {
    const chartData = [
      { name: "Alto", value: data.highCompliancePercentage },
      { name: "Medio", value: data.mediumCompliancePercentage },
      { name: "Bajo", value: data.lowCompliancePercentage },
    ];
    
    const areaProjectsCount = allProjects.filter(p => data.areaNames.includes(p.area)).length;

    const getPeriodText = (q: Quarter) => {
        if (q === 'annual') return `el año ${year}`;
        switch(q) {
            case '1': return 'el primer trimestre (enero a marzo)';
            case '2': return 'el segundo trimestre (abril a junio)';
            case '3': return 'el tercer trimestre (julio a septiembre)';
            case '4': return 'el cuarto trimestre (octubre a diciembre)';
        }
    }

    const chartComponent = (
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} barSize={80}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis type="number" domain={[0, 100]} tickFormatter={(value) => `${value}%`}/>
            <Tooltip formatter={(value: number) => `${value.toFixed(2)}%`} />
            <Bar dataKey="value">
                <LabelList dataKey="value" position="top" formatter={(value: number) => `${value.toFixed(2)}%`} />
                {chartData.map((entry, index) => {
                    let color;
                    if (entry.name === 'Alto') color = '#2ca02c';
                    else if (entry.name === 'Medio') color = '#ffdd57';
                    else color = '#d62728';
                    return <Cell key={`cell-${index}`} fill={color} />;
                })}
            </Bar>
        </BarChart>
    );

    return (
        <div className="report-section">
          <h4 className="font-bold text-base mb-2">{sectionNumber} {title}</h4>
          <div className="space-y-4">
            <p className="text-justify indent-8 space-y-2">
                Durante el año {year}, las áreas {type === 'misional' ? 'misionales' : 'transversales'} del Ministerio de Cultura incluyeron un total de
                {' '}{areaProjectsCount} productos en el Plan Operativo Anual (POA). En este contexto, se
                programaron {data.totalProgrammed} metas específicas para su ejecución en {getPeriodText(quarter)}.
                Además, se ejecutaron {data.totalExecutedNonProgrammed} metas adicionales no previstas inicialmente.
            </p>
            <h5 className="font-bold text-sm my-2">Nivel de Cumplimiento</h5>
            <p className="text-justify indent-8 space-y-2">El análisis del grado de ejecución de estas metas revela lo siguiente:</p>
            <ul className="list-disc pl-5 space-y-2 text-sm">
                <li><strong>Alto cumplimiento (85% - 100%):</strong> Un {data.highCompliancePercentage.toFixed(2)}% de las metas, tanto planificadas como no programadas, alcanzaron un nivel de ejecución alto. Esto refleja un desempeño destacado en la implementación de las acciones previstas.</li>
                <li><strong>Cumplimiento medio (60% - 84%):</strong> {data.mediumCompliancePercentage.toFixed(2)}% de las metas se encuentran en este rango, lo que indica que no hubo metas con un avance intermedio.</li>
                <li><strong>Bajo cumplimiento (0% - 59%):</strong> El {data.lowCompliancePercentage.toFixed(2)}% restante de las metas muestra un nivel bajo de avance, lo cual representa un área de oportunidad significativa para mejorar la eficiencia y efectividad en la ejecución de las actividades.</li>
            </ul>

             <div className={cn("flex flex-col gap-8 items-center mt-8 chart-container-print")}>
                <div className="h-80 w-full">
                    <p className="text-center font-bold text-xs mb-2">Porcentaje de metas por nivel de cumplimiento</p>
                     {isPrinting ? (
                        <div className="flex justify-center">
                            <BarChart width={500} height={240} data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} barSize={80}>
                               {chartComponent.props.children}
                            </BarChart>
                        </div>
                     ) : (
                        <ResponsiveContainer width="100%" height={320}>
                           {chartComponent}
                        </ResponsiveContainer>
                     )}
                </div>

                <div className="flex justify-center w-full mt-6">
                    <div className='w-full max-w-xl rounded-lg border overflow-hidden'>
                        <table className="analysis-table w-full text-center">
                            <caption className="p-2 font-semibold bg-muted text-xs">Metas programadas y no programadas con su porcentaje de ejecución</caption>
                            <thead className='bg-muted text-sm'>
                                <tr>
                                    <th className="p-2 font-semibold border-b" rowSpan={2}>Rango de puntuación</th>
                                    <th className="p-2 font-semibold border-b" colSpan={2}>Metas</th>
                                    <th className="p-2 font-semibold border-b" rowSpan={2}>% Ejecución</th>
                                </tr>
                                <tr>
                                    <th className="p-2 font-semibold border-b">Programadas</th>
                                    <th className="p-2 font-semibold border-b">No programadas</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                <tr>
                                    <td className='p-2 border-b'>85% a 100%</td>
                                    <td className='p-2 border-b'>{data.highComplianceProgrammed}</td>
                                    <td className='p-2 border-b'>{data.highComplianceNonProgrammed}</td>
                                    <td className="p-2 border-b font-bold bg-green-200 semaforo-alto">{data.highCompliancePercentage.toFixed(2)}%</td>
                                </tr>
                                <tr>
                                    <td className='p-2 border-b'>60% a 84%</td>
                                    <td className='p-2 border-b'>{data.mediumComplianceProgrammed}</td>
                                    <td className='p-2 border-b'>0</td>
                                    <td className="p-2 border-b font-bold bg-yellow-200 semaforo-medio">{data.mediumCompliancePercentage.toFixed(2)}%</td>
                                </tr>
                                <tr>
                                    <td className='p-2 border-b'>0% a 59%</td>
                                    <td className='p-2 border-b'>{data.lowComplianceProgrammed}</td>
                                    <td className='p-2 border-b'>0</td>
                                    <td className="p-2 border-b font-bold bg-red-200 semaforo-bajo">{data.lowCompliancePercentage.toFixed(2)}%</td>
                                </tr>
                            </tbody>
                            <tfoot className='bg-muted text-sm'>
                                <tr className="font-bold">
                                    <td className='p-2'>Totales</td>
                                    <td className='p-2'>{data.totalProgrammed}</td>
                                    <td className='p-2'>{data.totalExecutedNonProgrammed}</td>
                                    <td className='p-2'>100.00%</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
          </div>
        </div>
    );
};

const PoaComplianceAnalysis = ({ quarterData, projects, isPrinting }: { quarterData: ReportQuarterData, projects: Project[], isPrinting?: boolean }) => {
    return (
        <div className="report-section">
            <h3 className="font-bold text-lg mb-4">5. Análisis General del Cumplimiento del POA</h3>
            <div className="flex flex-col gap-8">
                <AreaTypeAnalysis sectionNumber="5.1" title="Áreas Misionales" data={quarterData.mission} allProjects={projects} year={quarterData.year} type="misional" quarter={quarterData.quarter as Quarter} isPrinting={isPrinting} />
                <AreaTypeAnalysis sectionNumber="5.2" title="Áreas Transversales" data={quarterData.transversal} allProjects={projects} year={quarterData.year} type="transversal" quarter={quarterData.quarter as Quarter} isPrinting={isPrinting} />
            </div>
        </div>
    );
};

const AreaPerformanceSection = ({ areas, projects, monitoringData, quarterData, sortedProjectProgress }: { areas: AreaDetails[], projects: Project[], monitoringData: Record<string, PoaMonitoringData['quarters']>, quarterData: ReportQuarterData, sortedProjectProgress?: any[] }) => {
    const misionalAreas = areas.filter(a => quarterData.mission.areaNames.includes(a.name));
    const transversalAreas = areas.filter(a => quarterData.transversal.areaNames.includes(a.name));

    const calculatePerformance = (areaName: string): number | null => {
        const areaProjects = projects.filter(p => p.area === areaName);
        
        if ((quarterData.quarter as string) === 'annual') {
            if (!sortedProjectProgress) return null;

            const activeProjects = areaProjects
                .map(p => sortedProjectProgress.find(sp => sp.id === p.id))
                .filter((p): p is NonNullable<typeof p> => !!p && p.status !== 'Cancelado' && p.status !== 'Pospuesto');
            
            if (activeProjects.length === 0) {
                return areaProjects.length > 0 ? 0 : null;
            }
    
            const totalProgress = activeProjects.reduce((sum, p) => sum + (p.progress || 0), 0);
            const averagePerformance = Math.min(totalProgress / activeProjects.length, 100);
            return averagePerformance;
        }

        const allSubProducts = areaProjects.flatMap(p => 
            (p.subProducts?.length ? p.subProducts : [{ id: 'default' } as SubProduct]).map(sp => ({
                data: monitoringData[`${p.id}-${sp.id}`]?.[quarterData.quarter as '1'|'2'|'3'|'4']
            }))
        );

        const programmedSubProducts = allSubProducts.filter(item => item.data && item.data.programmed > 0);
        const totalProgrammed = programmedSubProducts.reduce((sum, item) => sum + item.data!.programmed, 0);
        const totalExecuted = programmedSubProducts.reduce((sum, item) => sum + item.data!.executed, 0);
        
        if (totalProgrammed === 0) {
            const hasAnyExecution = allSubProducts.some(item => item.data && item.data.executed > 0);
            return hasAnyExecution ? 100 : null;
        }
    
        const averagePerformance = Math.min((totalExecuted / totalProgrammed) * 100, 100);
        return averagePerformance;
    };

    const getPerformanceLevel = (percentage: number | null) => {
        if (percentage === null) return { level: 'N/A', webClass: '', printClass: '' };
        if (percentage >= 85) return { level: 'Alto', webClass: 'bg-green-200', printClass: 'semaforo-alto' };
        if (percentage >= 60) return { level: 'Medio', webClass: 'bg-yellow-200', printClass: 'semaforo-medio' };
        return { level: 'Bajo', webClass: 'bg-red-200', printClass: 'semaforo-bajo' };
    };

    const renderTable = (areaList: AreaDetails[], title: string) => (
        <div className="mb-6">
            <h4 className="font-bold text-base mb-2">{title}</h4>
            <Table className="performance-table">
                <TableHeader>
                    <TableRow>
                        <TableHead>Área</TableHead>
                        <TableHead className="text-center w-[150px]">% Ejecución</TableHead>
                        <TableHead className="text-center w-[150px]">Desempeño</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {areaList.map(area => {
                        const performance = calculatePerformance(area.name);
                        const { level, webClass, printClass } = getPerformanceLevel(performance);
                        return (
                            <TableRow key={area.id}>
                                <TableCell className="font-medium">{area.name}</TableCell>
                                <TableCell className="text-center">{performance !== null ? `${performance.toFixed(2)}%` : 'N/A'}</TableCell>
                                <TableCell className={cn("text-center font-bold", webClass, printClass)}>{level}</TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    )
    
    return (
        <div className="report-section">
            <h3 className="font-bold text-lg mb-4">6. Desempeño por Área</h3>
            {renderTable(misionalAreas, "6.1 Áreas Misionales")}
            {renderTable(transversalAreas, "6.2 Áreas Transversales")}
            <p className="text-xs italic mt-4">
                Un valor de N/A en '% Ejecución' indica que no hubo programación de metas para el periodo.
            </p>
        </div>
    )
};


const AreaActivityMatrix = ({ area, quarter, projects, monitoringData, sortedProjectProgress }: { area: AreaDetails, quarter: Quarter, projects: Project[], monitoringData: Record<string, PoaMonitoringData['quarters']>, sortedProjectProgress?: any[] }) => {
    const areaProjects = projects.filter(p => p.area === area.name);
    const isAnnual = quarter === 'annual';

    const getArticle = (areaName: string) => {
        if (areaName.startsWith("Dirección") || areaName.startsWith("Comisión") || areaName.startsWith("Oficina") || areaName.startsWith("Gobernación")) return "La";
        if (areaName.startsWith("Viceministerio")) return "El";
        return "";
    };

    const getSummaryText = () => {
        const article = getArticle(area.name);
        const areaTitle = `${article} ${area.name}`;
        const totalProductsCount = areaProjects.length;
    
        const subProductsForArea = areaProjects.flatMap(p =>
            (p.subProducts?.length ? p.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct]).map(sp => ({
                project: p, subProduct: sp
            }))
        );
    
        if (isAnnual) {
<<<<<<< HEAD
            const projectProgresses = areaProjects.map(p => {
                const subProducts = p.subProducts?.length ? p.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
                
                const getSubProductStatus = (subProductId: string): QuarterlyData['status'] => {
                    const data = monitoringData[`${p.id}-${subProductId}`];
                    if (!data) return 'Sin Ejecución';
                    for (const q of (['4', '3', '2', '1'] as const)) {
                        const status = (data as any)[q]?.status;
                        if (status && status !== 'Sin Ejecución' && status !== 'Planificado') return status;
                    }
                    for (const q of (['1','2','3','4'] as const)) {
                        const status = (data as any)[q]?.status;
                        if(status) return status;
                    }
                    return 'Sin Ejecución';
                }
    
                const activeSubProducts = subProducts.filter(sp => {
                    const status = getSubProductStatus(sp.id);
                    return status !== 'Cancelado' && status !== 'Pospuesto';
                });
    
                if (activeSubProducts.length === 0) return { progress: 0, active: false };
    
                const totalSubProductProgress = activeSubProducts.reduce((sum, sp) => {
                    const data = monitoringData[`${p.id}-${sp.id}`];
                    const totalExecuted = (['1', '2', '3', '4'] as const).reduce((sum, q) => sum + ((data as any)[q]?.executed || 0), 0);
                    const annualGoal = sp.annualGoal || 0;
                    let progress = 0;
                    if (annualGoal > 0) {
                        progress = Math.min(((totalExecuted / annualGoal) * 100), 100);
                    } else if (totalExecuted > 0) {
                        progress = 100;
                    }
                    return sum + progress;
                }, 0);
                return { progress: totalSubProductProgress / activeSubProducts.length, active: true };
            });
    
            const activeProjectsProgress = projectProgresses.filter(p => p.active);
            const areaTotalProgress = activeProjectsProgress.length > 0
                ? Math.min(activeProjectsProgress.reduce((sum, p) => sum + p.progress, 0) / activeProjectsProgress.length, 100)
=======
            if (!sortedProjectProgress) return `${areaTitle} posee un total de ${totalProductsCount} productos.`;

            const activeProjects = areaProjects
                .map(p => sortedProjectProgress.find(sp => sp.id === p.id))
                .filter((p): p is NonNullable<typeof p> => !!p && p.status !== 'Cancelado' && p.status !== 'Pospuesto');
    
            const areaTotalProgress = activeProjects.length > 0
                ? Math.min(activeProjects.reduce((sum, p) => sum + (p.progress || 0), 0) / activeProjects.length, 100)
>>>>>>> 4adcc859f5f5aab4b6c9353dc0c190d0d4b7e77a
                : 0;
    
            const executedNonProgrammedCount = subProductsForArea
                .map(item => {
                    const allQuarters = monitoringData[`${item.project.id}-${item.subProduct.id}`];
                    if (!allQuarters) return { totalProgrammed: 0, totalExecuted: 0 };
                    const totalProgrammed = (['1', '2', '3', '4'] as const).reduce((sum, q) => sum + ((allQuarters as any)[q]?.programmed || 0), 0);
                    const totalExecuted = (['1', '2', '3', '4'] as const).reduce((sum, q) => sum + ((allQuarters as any)[q]?.executed || 0), 0);
                    return { totalProgrammed, totalExecuted };
                })
                .filter(item => item.totalProgrammed === 0 && item.totalExecuted > 0)
                .reduce((sum, item) => sum + item.totalExecuted, 0);
    
            let summary = `${areaTitle} posee un total de ${totalProductsCount} ${totalProductsCount === 1 ? 'producto institucional' : 'productos institucionales'}.`;
            summary += ` Para el año evaluado, logró un cumplimiento general de ${areaTotalProgress.toFixed(2)}%.`;
    
            if (executedNonProgrammedCount > 0) {
                summary += ` Adicionalmente, se destaca la ejecución de ${executedNonProgrammedCount} ${executedNonProgrammedCount === 1 ? 'meta no prevista' : 'metas no previstas'}.`;
            }
            return summary;
        } else {
            const subProductsForQuarter = subProductsForArea.map(item => ({
                ...item,
                data: monitoringData[`${item.project.id}-${item.subProduct.id}`]?.[quarter as '1'|'2'|'3'|'4']
            }));
    
            const programmedSubProducts = subProductsForQuarter.filter(item => item.data && item.data.programmed > 0);
            const totalProgrammedGoals = programmedSubProducts.reduce((sum, item) => sum + (item.data?.programmed || 0), 0);
            const totalExecutedOnProgrammed = programmedSubProducts.reduce((sum, item) => sum + (item.data?.executed || 0), 0);
    
            let compliancePercentage = 0;
            if (totalProgrammedGoals > 0) {
                compliancePercentage = (totalExecutedOnProgrammed / totalProgrammedGoals) * 100;
            } else if (subProductsForQuarter.some(item => item.data && item.data.executed > 0)) {
                compliancePercentage = 100;
            }
        
            const executedNonProgrammedCount = subProductsForQuarter.filter(item => item.data && item.data.executed > 0 && item.data.programmed === 0).reduce((sum, item) => sum + (item.data?.executed || 0), 0);
        
            let summary = `${areaTitle} posee un total de ${totalProductsCount} ${totalProductsCount === 1 ? 'producto institucional' : 'productos institucionales'}.`;
        
            if (totalProgrammedGoals > 0) {
                summary += ` Para el trimestre evaluado, se programaron ${totalProgrammedGoals} ${totalProgrammedGoals === 1 ? 'meta específica' : 'metas específicas'}, logrando un cumplimiento general de ${compliancePercentage.toFixed(2)}%.`;
            } else {
                summary += ` Para el trimestre evaluado, no se reportaron metas programadas.`;
            }
        
            if (executedNonProgrammedCount > 0) {
                summary += ` Adicionalmente, se destaca la ejecución de ${executedNonProgrammedCount} ${executedNonProgrammedCount === 1 ? 'meta no prevista' : 'metas no previstas'}, demostrando iniciativa en la gestión.`;
            }
            
            return summary;
        }
    };

    const getStatusClasses = (status?: QuarterlyData['status']) => {
        if (!status) return { web: '', print: '' };
        switch (status) {
            case 'Completado': return { web: 'bg-green-100', print: 'status-completado' };
            case 'En Ejecución': return { web: 'bg-blue-100', print: 'status-en-ejecucion' };
            case 'Planificado': return { web: 'bg-gray-100', print: 'status-planificado' };
            case 'Retrasado': return { web: 'bg-orange-100', print: 'status-retrasado' };
            case 'Sin Ejecución': return { web: 'bg-red-100', print: 'status-sin-avance' };
            case 'Cancelado': return { web: 'bg-zinc-200', print: 'status-cancelado' };
            case 'Pospuesto': return { web: 'bg-sky-200', print: 'status-pospuesto' };
            case 'No Reportado': return { web: 'bg-indigo-100', print: 'status-no-reportado' };
            default: return { web: '', print: '' };
        }
    };


    return (
        <div className="report-section mb-6">
            <h4 className="font-bold text-base">{area.name}</h4>
            
            <p className="text-sm text-justify text-muted-foreground my-2 indent-8">
                {getSummaryText()}
            </p>

            <div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead style={{ width: '25%' }}>Producto POA / Nombre de la actividad</TableHead>
                            <TableHead style={{ width: '20%' }}>Sub-Producto</TableHead>
                            <TableHead style={{ width: '10%' }}>Unidad de Medida</TableHead>
                            <TableHead style={{ width: '8%' }} className="text-center">Meta Anual</TableHead>
                            {!isAnnual && <TableHead style={{ width: '8%' }} className="text-center">Metas Programadas</TableHead>}
                            <TableHead style={{ width: '8%' }} className="text-center">Metas Ejecutadas</TableHead>
                            <TableHead style={{ width: '12%' }} className="text-center">% Ejecución</TableHead>
                            <TableHead style={{ width: '10%' }}>Estado</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {areaProjects.length > 0 ? areaProjects.map(project => {
                            const subProducts = project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
                            return subProducts.map((sp, index) => {
                                const allQuartersData = monitoringData[`${project.id}-${sp.id}`];

                                let programmed, executed, status: QuarterlyData['status'] | undefined, noActivity;
                                let executionPercentage: number | string;
                                
                                if (isAnnual) {
                                    executed = (['1', '2', '3', '4'] as const).reduce((sum, q) => sum + ((allQuartersData as any)?.[q]?.executed || 0), 0);
                                    for (const q of (['4', '3', '2', '1'] as const)) {
                                        const qStatus = (allQuartersData as any)?.[q]?.status;
                                        if (qStatus && qStatus !== 'Sin Ejecución' && qStatus !== 'Planificado') { status = qStatus; break; }
                                    }
                                    if (!status) status = allQuartersData?.['4']?.status || allQuartersData?.['3']?.status || allQuartersData?.['2']?.status || allQuartersData?.['1']?.status || 'Sin Ejecución';
                                } else {
                                    const qKey = quarter.toString() as '1'|'2'|'3'|'4';
                                    const qData = allQuartersData?.[qKey];
                                    programmed = qData?.programmed ?? 0;
                                    executed = qData?.executed ?? 0;
                                    status = qData?.status;
                                }
                                
                                noActivity = isAnnual ? executed === 0 : (programmed === 0 && executed === 0);
                                const { web: webClass, print: printClass } = getStatusClasses(status);

                                if (isAnnual) {
                                    if (sp.annualGoal && sp.annualGoal > 0) {
                                        executionPercentage = (executed / sp.annualGoal) * 100;
                                    } else if (executed > 0) {
                                        executionPercentage = 100;
                                    } else {
                                        executionPercentage = 0;
                                    }
                                } else {
                                    if ((programmed ?? 0) > 0) {
                                        executionPercentage = (executed / (programmed ?? 1)) * 100;
                                    } else if (executed > 0) {
                                        executionPercentage = 100;
                                    } else {
                                        executionPercentage = 'N/A';
                                    }
                                }

                                return (
                                    <TableRow key={`${project.id}-${sp.id}`}>
                                        {index === 0 && (
                                            <TableCell className="font-medium align-top" rowSpan={subProducts.length}>
                                                {project.name}
                                            </TableCell>
                                        )}
                                        <TableCell>{sp.name || 'N/A'}</TableCell>
                                        <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                                        <TableCell className="text-center">{sp.annualGoal ?? 'N/A'}</TableCell>
                                        {!isAnnual && <TableCell className="text-center">{noActivity ? 'N/A' : programmed}</TableCell>}
                                        <TableCell className="text-center">{noActivity ? 'N/A' : executed}</TableCell>
                                        <TableCell className="text-center">
                                            {noActivity ? 'N/A' : (
                                                executionPercentage !== 'N/A' ? (
                                                    <div className="flex items-center justify-center gap-2">
                                                        <span>{typeof executionPercentage === 'number' ? `${executionPercentage.toFixed(2)}%` : executionPercentage}</span>
                                                        <Progress value={Number(executionPercentage)} className="w-20" />
                                                    </div>
                                                ) : 'N/A'
                                            )}
                                        </TableCell>
                                        <TableCell className={cn("text-center", webClass, printClass)}>{status || 'N/A'}</TableCell>
                                    </TableRow>
                                );
                            });
                        }) : (
                            <TableRow>
                                <TableCell colSpan={isAnnual ? 7 : 8} className="text-center h-24">
                                    No hay proyectos asignados a esta área.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};

interface PoaReportLayoutProps {
  quarterData: ReportQuarterData;
  areas: AreaDetails[];
  projects: Project[];
  isPrinting?: boolean;
  sortedProjectProgress?: any[];
}

export function PoaReportLayout({ quarterData, areas, projects, isPrinting = false, sortedProjectProgress }: PoaReportLayoutProps) {
    const misionalAreas = areas.filter(a => quarterData.mission.areaNames.includes(a.name));
    const transversalAreas = areas.filter(a => quarterData.transversal.areaNames.includes(a.name));

    const content = (
      <>
          <div className="page-break-after">
              <div className="report-section">
                  <h3 className="font-bold text-lg mb-1 text-left">1. Resumen Ejecutivo</h3>
                  <ExecutiveSummary quarterData={quarterData} />
              </div>
          </div>
          <div className="page-break-before">
              <div className="report-section">
                  <h3 className="font-bold text-lg mb-1 text-left">2. Marco Institucional</h3>
                  <InstitutionalFrameworkSection isPrinting={isPrinting} />
              </div>
          </div>
          <div className="page-break-before">
              <div className="report-section">
                  <h3 className="font-bold text-lg mb-1 text-left">3. Ejes Estratégicos</h3>
                  <StrategicAxesSection isPrinting={isPrinting}/>
              </div>
          </div>
          <div className="page-break-before">
              <div className="report-section">
                  <h3 className="font-bold text-lg mb-1 text-left">4. Aspectos Metodológicos</h3>
                  <MethodologySection />
              </div>
          </div>
          <div className="page-break-before">
              <PoaComplianceAnalysis quarterData={quarterData as any} projects={projects} isPrinting={isPrinting} />
          </div>
          <div className="page-break-before">
              <AreaPerformanceSection areas={areas} projects={projects} monitoringData={quarterData.monitoringData} quarterData={quarterData as any} sortedProjectProgress={sortedProjectProgress} />
          </div>
          
           <div className="page-break-before report-section">
            <h3 className="font-bold text-lg my-4 text-left">7. Matrices de Levantamiento de Actividades Trimestrales</h3>
            <div className="space-y-4">
                {misionalAreas.map((area) => (
                    <AreaActivityMatrix
                        key={area.id}
                        area={area}
                        quarter={quarterData.quarter as Quarter}
                        projects={projects}
                        monitoringData={quarterData.monitoringData}
                        sortedProjectProgress={sortedProjectProgress}
                    />
                ))}
                 {transversalAreas.map((area) => (
                    <AreaActivityMatrix
                        key={area.id}
                        area={area}
                        quarter={quarterData.quarter as Quarter}
                        projects={projects}
                        monitoringData={quarterData.monitoringData}
                        sortedProjectProgress={sortedProjectProgress}
                    />
                ))}
            </div>
          </div>
      </>
    );

    if (isPrinting) {
        return (
            <div className="print-container">
              <main className="space-y-6">
                {content}
              </main>
            </div>
        )
    }
    
    return (
      <div className="p-4 sm:p-6 bg-background rounded-lg shadow-md">
          <main className="mt-6 space-y-8">
              {content}
          </main>
      </div>
    );
}
