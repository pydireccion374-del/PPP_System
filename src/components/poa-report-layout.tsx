
'use client';

import React from 'react';
import { MinistryLogo } from '@/components/ministry-logo';
import { Bar, BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid, Legend, LabelList } from 'recharts';
import type { QuarterData, AreaComplianceData, Project, AreaDetails, SubProduct, PoaMonitoringData } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Progress } from './ui/progress';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';

const CoverPage = ({ quarterData }: { quarterData: QuarterData }) => {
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
    
    const elaborationYear = quarterData.quarter === '4' ? quarterData.year + 1 : quarterData.year;

    return (
        <div className="cover-page-print-only flex flex-col justify-between" style={{ height: '25cm' }}>
            <div className="flex-grow flex flex-col items-center justify-center text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/Imagen1.png" alt="Logo Ministerio de Cultura" className="h-32 w-auto mb-16" />
                
                <div className="text-[12px] font-bold font-mono tracking-wide space-y-2">
                    <p>INFORME DE MONITOREO Y EVALUACIÓN DEL</p>
                    <p>PLAN OPERATIVO ANUAL (POA)</p>
                    <p className="mt-4 capitalize">{getMonthRange(quarterData.quarter)} {quarterData.year}</p>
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
                    <p className="capitalize">{getElaborationMonth(quarterData.quarter)} {elaborationYear}</p>
                </div>
            </div>
        </div>
    )
}


const CommonHeader = ({ quarter, year }: { quarter: string, year: number }) => (
    <header className="mb-4 print:mb-2">
       <div className="flex flex-col items-center justify-center p-2 text-center ministry-logo-print">
        <MinistryLogo className="h-24 w-24" />
        <div className="flex flex-col items-center mt-2">
            <p className="font-artifex font-extralight" style={{ fontSize: '10px', letterSpacing: '0.15em' }}>GOBIERNO DE LA</p>
            <p className="font-artifex font-medium" style={{ fontSize: '12px', letterSpacing: '0.15em' }}>REPÚBLICA DOMINICANA</p>
            <hr className="w-16 my-1" style={{ borderTopWidth: '2px' }} />
            <p className="font-artifex font-medium" style={{ fontSize: '12px', letterSpacing: '0.1em' }}>MINISTERIO DE CULTURA</p>
        </div>
       </div>
        <div className="mt-4 print:mt-2">
            <h1 className="font-bold text-lg text-center">Informe de Seguimiento del Plan Operativo Anual (POA)</h1>
            <h2 className="text-center font-bold">Trimestre {quarter}, {year}</h2>
        </div>
    </header>
);

const ExecutiveSummary = ({ quarterData }: { quarterData: QuarterData }) => {
    const totalMissionGoals = quarterData.mission.totalProgrammed;
    const totalTransversalGoals = quarterData.transversal.totalProgrammed;

    return (
        <Card className="report-section">
          <CardContent className="pt-6 space-y-4">
            <p className="text-justify indent-8">
                El presente informe de monitoreo del Plan Operativo Anual (POA) evalúa la ejecución de metas programadas por las áreas misionales y transversales del Ministerio de Cultura (MINC) durante el <strong>Trimestre {quarterData.quarter} de {quarterData.year}</strong>. 
                En el POA, las áreas establecieron un total de <strong>{quarterData.totalProgrammedGoals}</strong> metas para este periodo ({totalMissionGoals} misionales + {totalTransversalGoals} transversales), ejecutándose además <strong>{quarterData.extraExecutedGoals}</strong> metas adicionales no previstas.
            </p>
            <p className="text-justify indent-8">
                Del total de <strong>{quarterData.totalProjects}</strong> proyectos programados, hasta la fecha <strong>{quarterData.completedProjectsCount}</strong> han sido completados y <strong>{quarterData.inProgressProjectsCount}</strong> se encuentran en ejecución.
                A continuación, se destacan aquellos que han presentado un avance positivo:
            </p>
            {quarterData.positiveProgressProjects.length > 0 ? (
                 <ul className="project-list list-disc pl-5 mt-2 space-y-1 text-sm">
                    {quarterData.positiveProgressProjects.map(name => <li key={name}>{name}</li>)}
                </ul>
            ) : (
                <p className="text-center font-medium mt-4">No hay proyectos con avance positivo para destacar en este trimestre.</p>
            )}
          </CardContent>
        </Card>
    );
};

const InstitutionalFrameworkSection = () => (
    <Card className="report-section h-full">
        <CardContent className="pt-6">
            <div className="space-y-6">
                <div>
                    <h4 className="font-bold text-sm mb-1 text-center">Misión</h4>
                    <p className="text-justify my-1 text-sm">
                        Conducir el Sistema Nacional de Cultura, mediante la formulación y aplicación de políticas públicas, de manera eficiente, participativa, inclusiva y diversa, salvaguardando el patrimonio cultural, las manifestaciones creativas y los derechos culturales.
                    </p>
                </div>
                <div>
                    <h4 className="font-bold text-sm mb-1 text-center">Visión</h4>
                    <p className="text-justify my-1 text-sm">
                        Ser una institución cohesionada, fortalecida, moderna, y eficaz que responda a los desafíos del desarrollo cultural sostenible a través de la participación de todos los sectores con iniciativas innovadoras y creativas que propicien la cultura como un ente de desarrollo.
                    </p>
                </div>
            </div>
            <div className="mt-6">
                <h4 className="font-bold text-sm mb-2 text-center">Valores</h4>
                <ul className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center text-sm">
                    <li>Transparencia</li>
                    <li>Compromiso</li>
                    <li>Respeto</li>
                    <li>Ética</li>
                    <li>Calidad en el servicio</li>
                    <li>Resiliencia</li>
                    <li>Innovación</li>
                </ul>
            </div>
        </CardContent>
    </Card>
);

const StrategicAxesSection = () => {
    const axes = [
        "Optimización de la Gestión Operativa y Administrativa en el Ministerio de Cultura y sus dependencias",
        "Promoción y Valoración de la Cultura Nacional",
        "Profesionalización y Desarrollo de las Industrias Culturales",
        "Generación de Conocimiento y Fortalecimiento del Análisis Cultural"
    ];

    return (
      <Card className="report-section h-full">
        <CardHeader>
          <CardTitle className="text-center">Ejes Estratégicos Institucionales</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-2">
            {axes.map((text, index) => (
              <div key={index} className="flex items-center">
                <div className="strategic-axis-arrow">
                  <span>{index + 1}</span>
                </div>
                <div className="strategic-axis-text">
                  <p className="text-sm">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
};


const MethodologySection = () => (
    <Card className="report-section">
      <CardHeader>
        <CardTitle className="text-center">Aspectos Metodológicos</CardTitle>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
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
           Un valor de cero (0) o N/A en 'Metas Programadas' indica que no hubo planificación para ese producto en el trimestre correspondiente.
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
                        <td className="border p-2 text-center">85% a 100%</td>
                        <td className="border p-2 text-center">Alto</td>
                        <td className="border p-2 text-center">
                          <div className="semaforo-legend mx-auto" style={{ backgroundColor: '#2ca02c' }}></div>
                        </td>
                    </tr>
                     <tr>
                        <td className="border p-2 text-center">60% a 84%</td>
                        <td className="border p-2 text-center">Medio</td>
                        <td className="border p-2 text-center">
                          <div className="semaforo-legend mx-auto" style={{ backgroundColor: '#ffdd57' }}></div>
                        </td>
                    </tr>
                     <tr>
                        <td className="border p-2 text-center">0% a 59%</td>
                        <td className="border p-2 text-center">Bajo</td>
                        <td className="border p-2 text-center">
                          <div className="semaforo-legend mx-auto" style={{ backgroundColor: '#d62728' }}></div>
                        </td>
                    </tr>
                </tbody>
            </table>
         </div>
      </CardContent>
    </Card>
);

const AreaTypeAnalysis = ({ title, data, allProjects, year, type, isPrinting }: { title: string, data: AreaComplianceData, allProjects: Project[], year: number, type: 'misional' | 'transversal', isPrinting?: boolean }) => {
    const chartData = [
      { name: "Alto", value: data.highCompliancePercentage },
      { name: "Medio", value: data.mediumCompliancePercentage },
      { name: "Bajo", value: data.lowCompliancePercentage },
    ];
    
    const areaProjectsCount = allProjects.filter(p => data.areaNames.includes(p.area)).length;

    return (
        <Card className="mt-4 report-section">
          <CardHeader>
            <CardTitle className="text-center">{title}</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <p className="text-justify indent-8 space-y-2">
                Durante el año {year}, las áreas {type === 'misional' ? 'misionales' : 'transversales'} del Ministerio de Cultura incluyeron un total de
                {' '}{areaProjectsCount} productos en el Plan Operativo Anual (POA). En este contexto, se
                programaron {data.totalProgrammed} metas específicas para su ejecución en el segundo trimestre (abril a
                junio). Además, se ejecutaron {data.totalExecutedNonProgrammed} metas adicionales no previstas inicialmente.
            </p>
            <h5 className="font-bold text-sm my-2">NIVEL DE CUMPLIMIENTO</h5>
            <p className="text-justify indent-8 space-y-2">El análisis del grado de avance de estas metas revela lo siguiente:</p>
            <ul className="list-disc pl-5 space-y-2 text-sm">
                <li><strong>Alto cumplimiento (85% - 100%):</strong> Un {data.highCompliancePercentage.toFixed(2)}% de las metas, tanto planificadas como no planificadas, alcanzaron un nivel de ejecución alto. Esto refleja un desempeño destacado en la implementación de las acciones previstas.</li>
                <li><strong>Cumplimiento medio (60% - 84%):</strong> {data.mediumCompliancePercentage.toFixed(2)}% de las metas se encuentran en este rango, lo que indica que no hubo metas con un avance intermedio.</li>
                <li><strong>Bajo cumplimiento (0% - 59%):</strong> El {data.lowCompliancePercentage.toFixed(2)}% restante de las metas muestra un nivel bajo de avance, lo cual representa un área de oportunidad significativa para mejorar la eficiencia y efectividad en la ejecución de las actividades.</li>
            </ul>

            <div className="flex flex-col gap-8 items-center mt-8">
                <div className="h-80 w-full chart-container-print">
                    <p className="text-center font-bold text-xs mb-2">Porcentaje de metas por nivel de cumplimiento</p>
                    <ResponsiveContainer width="100%" height={isPrinting ? 240 : 320}>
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
                    </ResponsiveContainer>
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
                                    <td className="p-2 border-b font-bold">{data.highCompliancePercentage.toFixed(2)}%</td>
                                </tr>
                                <tr>
                                    <td className='p-2 border-b'>60% a 84%</td>
                                    <td className='p-2 border-b'>{data.mediumComplianceProgrammed}</td>
                                    <td className='p-2 border-b'>0</td>
                                    <td className="p-2 border-b font-bold">{data.mediumCompliancePercentage.toFixed(2)}%</td>
                                </tr>
                                <tr>
                                    <td className='p-2 border-b'>0% a 59%</td>
                                    <td className='p-2 border-b'>{data.lowComplianceProgrammed}</td>
                                    <td className='p-2 border-b'>0</td>
                                    <td className="p-2 border-b font-bold">{data.lowCompliancePercentage.toFixed(2)}%</td>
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
          </CardContent>
        </Card>
    );
};


const OverallComplianceSummary = ({ quarterData }: { quarterData: QuarterData }) => {
    const totalProgrammedGoals = quarterData.mission.totalProgrammed + quarterData.transversal.totalProgrammed;
    const totalNonProgrammedGoals = quarterData.mission.totalExecutedNonProgrammed + quarterData.transversal.totalExecutedNonProgrammed;
    const totalGoals = totalProgrammedGoals + totalNonProgrammedGoals;

    const highCompliance = quarterData.mission.highComplianceCount + quarterData.transversal.highComplianceCount;
    const highComplianceProgrammed = quarterData.mission.highComplianceProgrammed + quarterData.transversal.highComplianceProgrammed;
    const highComplianceNonProgrammed = quarterData.mission.highComplianceNonProgrammed + quarterData.transversal.highComplianceNonProgrammed;
    
    const mediumCompliance = quarterData.mission.mediumComplianceCount + quarterData.transversal.mediumComplianceCount;
    const mediumComplianceProgrammed = quarterData.mission.mediumComplianceProgrammed + quarterData.transversal.mediumComplianceProgrammed;
    const mediumComplianceNonProgrammed = quarterData.mission.mediumComplianceNonProgrammed + quarterData.transversal.mediumComplianceNonProgrammed;

    const lowCompliance = quarterData.mission.lowComplianceCount + quarterData.transversal.lowComplianceCount;
    const lowComplianceProgrammed = quarterData.mission.lowComplianceProgrammed + quarterData.transversal.lowComplianceProgrammed;
    const lowComplianceNonProgrammed = quarterData.mission.lowComplianceNonProgrammed + quarterData.transversal.lowComplianceNonProgrammed;

    const totalProgrammed = highComplianceProgrammed + mediumComplianceProgrammed + lowComplianceProgrammed;
    const totalNonProgrammed = highComplianceNonProgrammed + mediumComplianceNonProgrammed + lowComplianceNonProgrammed;


    return (
        <Card className="report-section mb-6">
            <CardHeader>
                <CardTitle className="text-center">Resumen General de Cumplimiento</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead rowSpan={2} className="align-bottom">Nivel de Cumplimiento</TableHead>
                            <TableHead colSpan={3} className="text-center">Cantidad de Metas</TableHead>
                            <TableHead rowSpan={2} className="text-center align-bottom">Porcentaje</TableHead>
                        </TableRow>
                         <TableRow>
                            <TableHead className="text-center">Programadas</TableHead>
                            <TableHead className="text-center">No Programadas</TableHead>
                            <TableHead className="text-center">Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <TableRow>
                            <TableCell>Alto (85% - 100%)</TableCell>
                            <TableCell className="text-center">{highComplianceProgrammed}</TableCell>
                            <TableCell className="text-center">{highComplianceNonProgrammed}</TableCell>
                            <TableCell className="text-center font-bold">{highCompliance}</TableCell>
                            <TableCell className="text-center">{(totalGoals > 0 ? (highCompliance / totalGoals * 100) : 0).toFixed(2)}%</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>Medio (60% - 84%)</TableCell>
                            <TableCell className="text-center">{mediumComplianceProgrammed}</TableCell>
                            <TableCell className="text-center">{mediumComplianceNonProgrammed}</TableCell>
                            <TableCell className="text-center font-bold">{mediumCompliance}</TableCell>
                            <TableCell className="text-center">{(totalGoals > 0 ? (mediumCompliance / totalGoals * 100) : 0).toFixed(2)}%</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>Bajo (0% - 59%)</TableCell>
                             <TableCell className="text-center">{lowComplianceProgrammed}</TableCell>
                            <TableCell className="text-center">{lowComplianceNonProgrammed}</TableCell>
                            <TableCell className="text-center font-bold">{lowCompliance}</TableCell>
                            <TableCell className="text-center">{(totalGoals > 0 ? (lowCompliance / totalGoals * 100) : 0).toFixed(2)}%</TableCell>
                        </TableRow>
                    </TableBody>
                     <tfoot className="font-bold bg-muted/50">
                        <TableRow>
                            <TableCell>Total General</TableCell>
                            <TableCell className="text-center">{totalProgrammed}</TableCell>
                            <TableCell className="text-center">{totalNonProgrammed}</TableCell>
                            <TableCell className="text-center">{totalProgrammed + totalNonProgrammed}</TableCell>
                            <TableCell className="text-center">100.00%</TableCell>
                        </TableRow>
                    </tfoot>
                </Table>
            </CardContent>
        </Card>
    );
};


const PoaComplianceAnalysis = ({ quarterData, projects, isPrinting }: { quarterData: QuarterData, projects: Project[], isPrinting?: boolean }) => {
    return (
        <Card className="report-section">
            <CardHeader>
                <CardTitle className="text-center">Análisis General del Cumplimiento del POA</CardTitle>
                <p className="text-sm italic text-muted-foreground font-normal text-center mt-2">Evaluación del desempeño de las áreas misionales y transversales.</p>
            </CardHeader>
            <CardContent className="pt-6">
                <OverallComplianceSummary quarterData={quarterData} />
                <div className="flex flex-col gap-6">
                    <AreaTypeAnalysis title="ÁREAS MISIONALES" data={quarterData.mission} allProjects={projects} year={quarterData.year} type="misional" isPrinting={isPrinting} />
                    <div className="page-break"></div>
                    <AreaTypeAnalysis title="ÁREAS TRANSVERSALES" data={quarterData.transversal} allProjects={projects} year={quarterData.year} type="transversal" isPrinting={isPrinting} />
                </div>
            </CardContent>
        </Card>
    );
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

const AreaActivityMatrix = ({ area, quarter, projects, monitoringData }: { area: AreaDetails, quarter: '1'|'2'|'3'|'4', projects: Project[], monitoringData: Record<string, PoaMonitoringData['quarters']> }) => {
    const areaProjects = projects.filter(p => p.area === area.name);
    
    const subProductsForArea = areaProjects.flatMap(project => 
        (project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct]).map(sp => ({
            project,
            subProduct: sp,
            data: monitoringData[`${project.id}-${sp.id}`]?.[quarter]
        }))
    );
    
    const programmedGoalsCount = subProductsForArea.filter(item => item.data && item.data.programmed > 0).length;
    const executedGoalsCount = subProductsForArea.filter(item => item.data && item.data.executed > 0).length;

    const completionPercentage = programmedGoalsCount > 0 ? (executedGoalsCount / programmedGoalsCount) * 100 : (executedGoalsCount > 0 ? 100 : 0);
    
    const getArticle = (areaName: string) => {
        if (areaName.startsWith("Dirección") || areaName.startsWith("Comisión") || areaName.startsWith("Oficina") || areaName.startsWith("Gobernación")) return "La";
        if (areaName.startsWith("Viceministerio")) return "El";
        return "";
    };

    return (
        <Card className="mb-4 report-section">
            <CardHeader>
                <CardTitle className="font-bold text-base mb-2 uppercase">{area.name}</CardTitle>
                 <p className="text-sm text-justify text-muted-foreground my-4 indent-8">
                    {getArticle(area.name)} {area.name} posee un total de {areaProjects.length} productos institucionales. Para el trimestre evaluado, se programaron {programmedGoalsCount} metas específicas. Se ejecutaron {executedGoalsCount} metas, lo que implica que el cumplimiento general de las metas programadas para el trimestre fue de {completionPercentage.toFixed(0)}%.
                </p>
            </CardHeader>
            <CardContent className="pt-6">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Producto POA / Nombre de la actividad</TableHead>
                            <TableHead>Sub-Producto</TableHead>
                            <TableHead>Unidad de Medida</TableHead>
                            <TableHead className="text-center">Meta Anual</TableHead>
                            <TableHead className="text-center">Metas Programadas</TableHead>
                            <TableHead className="text-center">Metas Ejecutadas</TableHead>
                            <TableHead className="text-center">% Ejecución</TableHead>
                            <TableHead>Estado</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {areaProjects.map(project => (
                            <React.Fragment key={project.id}>
                                {(project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct]).map(sp => {
                                    const quarterData = monitoringData[`${project.id}-${sp.id}`]?.[quarter];
                                    
                                    let executionPercentage: number | string = 'N/A';
                                    if (quarterData && quarterData.programmed > 0) {
                                        executionPercentage = Math.round((quarterData.executed / quarterData.programmed) * 100);
                                    } else if (quarterData && quarterData.executed > 0) {
                                        executionPercentage = 100;
                                    }

                                    return (
                                        <TableRow key={`${project.id}-${sp.id}`}>
                                            <TableCell className="font-medium">{project.name}</TableCell>
                                            <TableCell>{sp.name || 'N/A'}</TableCell>
                                            <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                                            <TableCell className="text-center">{sp.annualGoal ?? 'N/A'}</TableCell>
                                            <TableCell className="text-center">{quarterData?.programmed ?? 'N/A'}</TableCell>
                                            <TableCell className="text-center">{quarterData?.executed ?? 'N/A'}</TableCell>
                                            <TableCell className="text-center">
                                                {executionPercentage !== 'N/A' ? (
                                                <div className="flex items-center justify-center gap-2">
                                                    <span>{executionPercentage}%</span>
                                                    <Progress value={Number(executionPercentage)} className="w-20" />
                                                </div>
                                                ) : 'N/A'}
                                            </TableCell>
                                            <TableCell className={cn("text-center", quarterData ? getStatusColor(quarterData.status) : '')}>{quarterData?.status || 'N/A'}</TableCell>
                                        </TableRow>
                                    );
                                })}
                            </React.Fragment>
                        ))}
                         {areaProjects.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center h-24">
                                    No hay proyectos asignados a esta área.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
};

interface PoaReportLayoutProps {
  quarterData: QuarterData;
  areas: AreaDetails[];
  projects: Project[];
  isPrinting?: boolean;
}

export function PoaReportLayout({ quarterData, areas, projects, isPrinting = false }: PoaReportLayoutProps) {
    const misionalAreas = areas.filter(a => quarterData.mission.areaNames.includes(a.name));
    const transversalAreas = areas.filter(a => quarterData.transversal.areaNames.includes(a.name));

  const content = (
    <>
      <div>
        <h3 className="font-bold text-lg mb-1 text-center">Resumen Ejecutivo</h3>
        <p className="text-sm italic text-muted-foreground font-normal text-center mb-4">Un vistazo general al desempeño del trimestre.</p>
        <ExecutiveSummary quarterData={quarterData} />
      </div>

      <Separator className="my-8" />
      
       <div className="space-y-8">
            <div>
                <h3 className="font-bold text-lg mb-1 text-center">Marco Institucional</h3>
                 <p className="text-sm italic text-muted-foreground font-normal text-center mb-4">Misión, Visión y Valores que guían al Ministerio.</p>
                <InstitutionalFrameworkSection />
            </div>
            <div>
                <h3 className="font-bold text-lg mb-1 text-center">Ejes Estratégicos</h3>
                <p className="text-sm italic text-muted-foreground font-normal text-center mb-4">Alineación estratégica de los proyectos y metas.</p>
                <StrategicAxesSection />
            </div>
        </div>

      <Separator className="my-8" />

      <div>
        <h3 className="font-bold text-lg mb-1 text-center">Aspectos Metodológicos</h3>
        <p className="text-sm italic text-muted-foreground font-normal text-center mb-4">Cómo se recopiló y analizó la información para este informe.</p>
        <MethodologySection />
      </div>

      <Separator className="my-8" />

      <div>
        <PoaComplianceAnalysis quarterData={quarterData} projects={projects} isPrinting={isPrinting} />
      </div>
            
      <Separator className="my-8" />

      <div>
        <h3 className="font-bold text-lg mb-1 text-center">Matrices de Levantamiento de Actividades Trimestrales</h3>
        <p className="text-sm italic text-muted-foreground font-normal text-center mb-4">Detalle de las actividades y metas por cada área.</p>
        <Card className="report-section mt-4">
            <CardHeader>
                <CardTitle className="text-center">Áreas Misionales</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
                {misionalAreas.map(area => (
                    <AreaActivityMatrix key={area.id} area={area} quarter={quarterData.quarter} projects={projects} monitoringData={quarterData.monitoringData} />
                ))}
            </CardContent>
        </Card>
         <Card className="report-section mt-4">
            <CardHeader>
                <CardTitle className="text-center">Áreas Transversales</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
                {transversalAreas.map(area => (
                    <AreaActivityMatrix key={area.id} area={area} quarter={quarterData.quarter} projects={projects} monitoringData={quarterData.monitoringData} />
                ))}
            </CardContent>
        </Card>
      </div>
    </>
  );

  if (isPrinting) {
      return (
          <div className="print-container">
            <CoverPage quarterData={quarterData} />
            <div className="page-break" />

            <CommonHeader quarter={quarterData.quarter} year={quarterData.year} />
            <main className="space-y-6">
              <div>
                <h3 className="font-bold text-lg mb-1 text-center">Resumen Ejecutivo</h3>
                <ExecutiveSummary quarterData={quarterData} />
              </div>
              <Separator />
               <div className="space-y-8">
                <div>
                    <h3 className="font-bold text-lg mb-1 text-center">Marco Institucional</h3>
                    <p className="text-sm italic text-muted-foreground font-normal text-center mb-4">Misión, Visión y Valores que guían al Ministerio.</p>
                    <InstitutionalFrameworkSection />
                </div>
                 <div className="page-break" />
                 <div>
                    <h3 className="font-bold text-lg mb-1 text-center">Ejes Estratégicos</h3>
                    <p className="text-sm italic text-muted-foreground font-normal text-center mb-4">Alineación estratégica de los proyectos y metas.</p>
                    <StrategicAxesSection />
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="font-bold text-lg mb-1 text-center">Aspectos Metodológicos</h3>
                <MethodologySection />
              </div>
               <Separator />
              <div>
                 <PoaComplianceAnalysis quarterData={quarterData} projects={projects} isPrinting={isPrinting} />
              </div>
              <Separator />
              <div>
                <h3 className="font-bold text-lg mb-1 text-center">Matrices de Levantamiento de Actividades Trimestrales</h3>
                <div className="mt-4">
                  <h4 className="font-semibold text-base mb-2 text-center">Áreas Misionales</h4>
                  {misionalAreas.map(area => (
                    <React.Fragment key={area.id}>
                        <AreaActivityMatrix area={area} quarter={quarterData.quarter} projects={projects} monitoringData={quarterData.monitoringData} />
                        <div className="page-break" />
                    </React.Fragment>
                  ))}
                </div>
                <div className="mt-4">
                  <h4 className="font-semibold text-base mb-2 text-center">Áreas Transversales</h4>
                  {transversalAreas.map(area => (
                     <React.Fragment key={area.id}>
                        <AreaActivityMatrix area={area} quarter={quarterData.quarter} projects={projects} monitoringData={quarterData.monitoringData} />
                        <div className="page-break" />
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </main>
          </div>
      )
  }

  return (
    <div className="space-y-8">
        {content}
    </div>
  );
}
