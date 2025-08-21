
'use client';

import React from 'react';
import { MinistryLogo } from '@/components/ministry-logo';
import { Bar, BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import type { QuarterData, AreaComplianceData, Project, AreaDetails, SubProduct } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Progress } from './ui/progress';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';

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
        <Card className="report-section mb-4">
          <CardContent className="pt-6">
            <p>
                El presente informe de monitoreo del Plan Operativo Anual (POA) evalúa la ejecución de metas programadas por las áreas misionales y transversales del Ministerio de Cultura (MINC) durante el <strong>Trimestre {quarterData.quarter} de {quarterData.year}</strong>. 
                En el POA, las áreas establecieron un total de <strong>{quarterData.totalProgrammedGoals}</strong> metas para este periodo ({totalMissionGoals} misionales + {totalTransversalGoals} transversales), ejecutándose además <strong>{quarterData.extraExecutedGoals}</strong> metas adicionales no previstas.
            </p>
            <p>
                Del total de <strong>{quarterData.totalProjects}</strong> proyectos programados, hasta la fecha <strong>{quarterData.completedProjectsCount}</strong> han sido completados y <strong>{quarterData.inProgressProjectsCount}</strong> se encuentran en ejecución.
                A continuación, se destacan aquellos que han presentado un avance positivo:
            </p>
            {quarterData.positiveProgressProjects.length > 0 ? (
                 <ul className="project-list">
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
    <Card className="report-section mb-4">
      <CardHeader>
        <CardTitle className="text-center">Marco Estratégico Institucional</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <h4 className="font-bold text-sm mb-1">Misión</h4>
                <p>
                    Conducir el Sistema Nacional de Cultura, mediante la formulación y aplicación de políticas públicas, de manera eficiente, participativa, inclusiva y diversa, salvaguardando el patrimonio cultural, las manifestaciones creativas y los derechos culturales.
                </p>
            </div>
            <div>
                <h4 className="font-bold text-sm mb-1">Visión</h4>
                <p>
                    Ser una institución cohesionada, fortalecida, moderna, y eficaz que responda a los desafíos del desarrollo cultural sostenible a través de la participación de todos los sectores con iniciativas innovadoras y creativas que propicien la cultura como un ente de desarrollo.
                </p>
            </div>
        </div>
        <div className="mt-4">
            <h4 className="font-bold text-sm mb-1 text-center">Valores</h4>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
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
        <Card className="report-section mb-4">
            <CardHeader>
                <CardTitle className="text-center">Ejes Estratégicos Institucionales</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    {axes.map((text, index) => (
                        <div key={index} className="flex items-center">
                            <div className="strategic-axis-arrow">
                                <span>{index + 1}</span>
                            </div>
                            <div className="strategic-axis-text">
                                <p>{text}</p>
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
      <CardContent>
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
         <div className="formula-container">
            <span className="formula text-sm italic">%Ejecución =</span>
            <div className="formula-fraction">
                <span className="formula-numerator">total de metas cumplidas</span>
                <span className="formula-denominator">total de metas programadas</span>
            </div>
            <span className="formula text-sm italic">x 100</span>
        </div>
        <p>
           Un valor de cero (0) en 'Metas Programadas' indica que no hubo planificación para ese producto en el trimestre correspondiente.
        </p>
         <table className="semaforo-table">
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
                    <td className="border p-1 text-center"><div className="semaforo-legend" style={{backgroundColor: '#2ca02c'}}></div></td>
                </tr>
                 <tr>
                    <td className="border p-1 text-center">60% a 84%</td>
                    <td className="border p-1 text-center">Medio</td>
                    <td className="border p-1 text-center"><div className="semaforo-legend" style={{backgroundColor: '#ffdd57'}}></div></td>
                </tr>
                 <tr>
                    <td className="border p-1 text-center">0% a 59%</td>
                    <td className="border p-1 text-center">Bajo</td>
                    <td className="border p-1 text-center"><div className="semaforo-legend" style={{backgroundColor: '#d62728'}}></div></td>
                </tr>
            </tbody>
        </table>
      </CardContent>
    </Card>
);

const AreaTypeAnalysis = ({ title, data, allProjects, year, type, isPrinting }: { title: string, data: AreaComplianceData, allProjects: Project[], year: number, type: 'misional' | 'transversal', isPrinting?: boolean }) => {
    
    const chartData = [
        { name: '85% a 100%', value: data.highCompliancePercentage },
        { name: '60% a 84%', value: data.mediumCompliancePercentage },
        { name: '0% a 59%', value: data.lowCompliancePercentage },
    ];

    const colors = ['#2ca02c', '#ffdd57', '#d62728'];

    const areaProjectsCount = allProjects.filter(p => data.areaNames.includes(p.area)).length;

    return (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>{title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>
                Durante el año {year}, las áreas {type === 'misional' ? 'misionales' : 'transversales'} del Ministerio de Cultura incluyeron un total de
                {' '}{areaProjectsCount} productos en el Plan Operativo Anual (POA). En este contexto, se
                programaron {data.totalProgrammed} metas específicas para su ejecución en el segundo trimestre (abril a
                junio). Además, se ejecutaron {data.totalExecutedNonProgrammed} metas adicionales no previstas inicialmente.
            </p>
            <h5 className="font-bold text-sm my-2">NIVEL DE CUMPLIMIENTO</h5>
            <p>El análisis del grado de avance de estas metas revela lo siguiente:</p>
            <ul className="list-disc pl-5">
                <li><strong>Alto cumplimiento (85% - 100%):</strong> Un {data.highCompliancePercentage.toFixed(2)}% de las metas, tanto planificadas como no planificadas, alcanzaron un nivel de ejecución alto. Esto refleja un desempeño destacado en la implementación de las acciones previstas.</li>
                <li><strong>Cumplimiento medio (60% - 84%):</strong> {data.mediumCompliancePercentage.toFixed(2)}% de las metas se encuentran en este rango, lo que indica que no hubo metas con un avance intermedio.</li>
                <li><strong>Bajo cumplimiento (0% - 59%):</strong> El {data.lowCompliancePercentage.toFixed(2)}% restante de las metas muestra un nivel bajo de avance, lo cual representa un área de oportunidad significativa para mejorar la eficiencia y efectividad en la ejecución de las actividades.</li>
            </ul>

            <div className="flex flex-col gap-4 items-center">
                 <div className="h-80 w-full mt-4 chart-container-print">
                    <p className="text-center font-bold text-xs mb-2">Porcentaje de ejecución general por rango de puntuación</p>
                    <ResponsiveContainer width="100%" height={isPrinting ? 240 : '100%'}>
                         <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }} isAnimationActive={!isPrinting}>
                            <XAxis type="number" domain={[0, 100]} tickFormatter={(tick) => `${tick}%`} />
                            <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: '10px' }}/>
                            <Tooltip formatter={(value: number) => `${value.toFixed(2)}%`} />
                            <Bar dataKey="value" barSize={20} isAnimationActive={!isPrinting}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={colors[index]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                 <table className="analysis-table">
                    <caption>Metas programadas y no programadas con su porcentaje de ejecución</caption>
                    <thead>
                        <tr>
                            <th rowSpan={2}>Rango de puntuación</th>
                            <th colSpan={2}>Metas</th>
                            <th rowSpan={2}>% Ejecución</th>
                        </tr>
                        <tr>
                            <th>Programadas</th>
                            <th>No programadas</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>85% a 100%</td>
                            <td>{data.highComplianceProgrammed}</td>
                            <td>{data.highComplianceNonProgrammed}</td>
                            <td className="bg-green-cell">{data.highCompliancePercentage.toFixed(2)}%</td>
                        </tr>
                        <tr>
                            <td>60% a 84%</td>
                            <td>{data.mediumComplianceProgrammed}</td>
                            <td>0</td>
                            <td className="bg-yellow-cell">{data.mediumCompliancePercentage.toFixed(2)}%</td>
                        </tr>
                        <tr>
                            <td>0% a 59%</td>
                            <td>{data.lowComplianceProgrammed}</td>
                            <td>0</td>
                            <td className="bg-red-cell">{data.lowCompliancePercentage.toFixed(2)}%</td>
                        </tr>
                    </tbody>
                    <tfoot>
                        <tr className="font-bold">
                            <td>Totales</td>
                            <td>{data.totalProgrammed}</td>
                            <td>{data.totalExecutedNonProgrammed}</td>
                            <td>{(data.highCompliancePercentage + data.mediumCompliancePercentage + data.lowCompliancePercentage).toFixed(2)}%</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
          </CardContent>
        </Card>
    );
};


const PoaComplianceAnalysis = ({ quarterData, projects, isPrinting }: { quarterData: QuarterData, projects: Project[], isPrinting?: boolean }) => {
    const { mission, transversal } = quarterData;
    const totalGoals = mission.totalGoals + transversal.totalGoals;
    
    const generalData = {
        high: totalGoals > 0 ? ((mission.highComplianceCount + transversal.highComplianceCount) / totalGoals) * 100 : 0,
        medium: totalGoals > 0 ? ((mission.mediumComplianceCount + transversal.mediumComplianceCount) / totalGoals) * 100 : 0,
        low: totalGoals > 0 ? ((mission.lowComplianceCount + transversal.lowComplianceCount) / totalGoals) * 100 : 0,
        totalProgrammed: mission.totalProgrammed + transversal.totalProgrammed,
        totalExecutedNonProgrammed: mission.totalExecutedNonProgrammed + transversal.totalExecutedNonProgrammed,
        highComplianceProgrammed: mission.highComplianceProgrammed + transversal.highComplianceProgrammed,
        highComplianceNonProgrammed: mission.highComplianceNonProgrammed + transversal.highComplianceNonProgrammed,
        mediumComplianceProgrammed: mission.mediumComplianceProgrammed + transversal.mediumComplianceProgrammed,
        lowComplianceProgrammed: mission.lowComplianceProgrammed + transversal.lowComplianceProgrammed,
    };
    
    const generalChartData = [
        { name: '85% a 100%', value: generalData.high },
        { name: '60% a 84%', value: generalData.medium },
        { name: '0% a 59%', value: generalData.low },
    ];

    const colors = ['#2ca02c', '#ffdd57', '#d62728'];
    
    return (
        <div className="report-section">
            <Card className="mt-4">
                <CardHeader>
                    <CardTitle>Análisis General</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>
                        Para el trimestre evaluado, se programaron un total de {generalData.totalProgrammed} metas y se ejecutaron {generalData.totalExecutedNonProgrammed} metas adicionales no previstas. El análisis combinado del desempeño institucional es el siguiente:
                    </p>
                    <div className="flex flex-col gap-4 items-center">
                        <div className="h-80 w-full mt-4 chart-container-print">
                            <p className="text-center font-bold text-xs mb-2">Porcentaje de ejecución general por rango de puntuación</p>
                            <ResponsiveContainer width="100%" height={isPrinting ? 240 : '100%'}>
                                <BarChart data={generalChartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }} isAnimationActive={!isPrinting}>
                                    <XAxis type="number" domain={[0, 100]} tickFormatter={(tick) => `${tick}%`} />
                                    <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: '10px' }}/>
                                    <Tooltip formatter={(value: number) => `${value.toFixed(2)}%`} />
                                    <Bar dataKey="value" barSize={20} isAnimationActive={!isPrinting}>
                                        {generalChartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={colors[index]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <table className="analysis-table">
                            <caption>Metas programadas y no programadas con su porcentaje de ejecución</caption>
                            <thead>
                                <tr>
                                    <th rowSpan={2}>Rango de puntuación</th>
                                    <th colSpan={2}>Metas</th>
                                    <th rowSpan={2}>% Ejecución</th>
                                </tr>
                                <tr>
                                    <th>Programadas</th>
                                    <th>No programadas</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>85% a 100%</td>
                                    <td>{generalData.highComplianceProgrammed}</td>
                                    <td>{generalData.highComplianceNonProgrammed}</td>
                                    <td className="bg-green-cell">{generalData.high.toFixed(2)}%</td>
                                </tr>
                                <tr>
                                    <td>60% a 84%</td>
                                    <td>{generalData.mediumComplianceProgrammed}</td>
                                    <td>0</td>
                                    <td className="bg-yellow-cell">{generalData.medium.toFixed(2)}%</td>
                                </tr>
                                <tr>
                                    <td>0% a 59%</td>
                                    <td>{generalData.lowComplianceProgrammed}</td>
                                    <td>0</td>
                                    <td className="bg-red-cell">{generalData.low.toFixed(2)}%</td>
                                </tr>
                            </tbody>
                            <tfoot>
                                <tr className="font-bold">
                                    <td>Totales</td>
                                    <td>{generalData.totalProgrammed}</td>
                                    <td>{generalData.totalExecutedNonProgrammed}</td>
                                    <td>{(generalData.high + generalData.medium + generalData.low).toFixed(2)}%</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </CardContent>
            </Card>

            <AreaTypeAnalysis title="ÁREAS MISIONALES" data={quarterData.mission} allProjects={projects} year={quarterData.year} type="misional" isPrinting={isPrinting} />
            <div className="page-break"></div>
            <AreaTypeAnalysis title="ÁREAS TRANSVERSALES" data={quarterData.transversal} allProjects={projects} year={quarterData.year} type="transversal" isPrinting={isPrinting} />
        </div>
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

const AreaActivityMatrix = ({ area, quarter, projects, monitoringData, isPrinting, isScreenView }: { area: AreaDetails, quarter: '1'|'2'|'3'|'4', projects: Project[], monitoringData: Record<string, PoaMonitoringData['quarters']>, isPrinting?: boolean, isScreenView?: boolean }) => {
    const areaProjects = projects.filter(p => p.area === area.name);
    
    const subProductsForArea = areaProjects.flatMap(project => 
        (project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct]).map(sp => {
            const data = monitoringData[`${project.id}-${sp.id}`]?.[quarter];
            return { sp, project, data };
        })
    );
    
    const programmedGoalsCount = subProductsForArea.filter(item => item.data && item.data.programmed >= 1).length;
    const executedGoalsCount = subProductsForArea.filter(item => item.data && item.data.executed >= 1).length;

    const completionPercentage = programmedGoalsCount > 0 ? (executedGoalsCount / programmedGoalsCount) * 100 : (executedGoalsCount > 0 ? 100 : 0);
    
    const hasActivity = areaProjects.length > 0;

    if (!hasActivity) {
        return null;
    }
    
    const getArticle = (areaName: string) => {
        if (areaName.startsWith("Dirección") || areaName.startsWith("Comisión") || areaName.startsWith("Oficina") || areaName.startsWith("Gobernación")) return "La";
        if (areaName.startsWith("Viceministerio")) return "El";
        return "El/La";
    };

    return (
        <Card className="mb-4">
            <CardHeader>
                <CardTitle className="font-bold text-base mb-2 uppercase">{area.name}</CardTitle>
                 <p className="text-sm text-muted-foreground">
                    {getArticle(area.name)} {area.name} posee un total de {areaProjects.length} productos institucionales. Para el trimestre evaluado, se programaron {programmedGoalsCount} metas específicas. Se ejecutaron {executedGoalsCount} metas, lo que implica que el cumplimiento general de las metas programadas para el trimestre fue de {completionPercentage.toFixed(0)}%.
                </p>
            </CardHeader>
            <CardContent>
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
                                    if (!quarterData) return null;

                                    const isInactiveForPrint = isPrinting && quarterData.programmed === 0 && quarterData.executed === 0;

                                    if(isPrinting && isInactiveForPrint) return null;
                                    if(isScreenView && isInactiveForPrint) return null;

                                    let executionPercentage = 0;
                                    if (quarterData.programmed > 0) {
                                        executionPercentage = Math.round((quarterData.executed / quarterData.programmed) * 100);
                                    } else if (quarterData.executed > 0) {
                                        executionPercentage = 100;
                                    }
                                    
                                    const showNA = (isPrinting || isScreenView) && quarterData.programmed === 0 && quarterData.executed === 0;

                                    return (
                                        <TableRow key={`${project.id}-${sp.id}`}>
                                            <TableCell className="font-medium">{project.name}</TableCell>
                                            <TableCell>{sp.name || 'N/A'}</TableCell>
                                            <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                                            <TableCell className="text-center">{sp.annualGoal || 'N/A'}</TableCell>
                                            <TableCell className="text-center">{showNA ? 'N/A' : quarterData.programmed}</TableCell>
                                            <TableCell className="text-center">{showNA ? 'N/A' : quarterData.executed}</TableCell>
                                            <TableCell className="text-center">
                                                {showNA ? 'N/A' : (
                                                    <div className="flex items-center justify-center gap-2">
                                                        <span>{executionPercentage}%</span>
                                                        <Progress value={executionPercentage} className="w-20" />
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell className={cn("text-center", getStatusColor(quarterData.status))}>{quarterData.status}</TableCell>
                                        </TableRow>
                                    );
                                })}
                            </React.Fragment>
                        ))}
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
  isScreenView?: boolean;
}

export function PoaReportLayout({ quarterData, areas, projects, isPrinting = false, isScreenView = false }: PoaReportLayoutProps) {
    const misionalAreas = areas.filter(a => quarterData.mission.areaNames.includes(a.name));
    const transversalAreas = areas.filter(a => quarterData.transversal.areaNames.includes(a.name));

  const content = (
    <>
      <div className="text-center">
        <h3 className="font-bold text-lg mb-1">Resumen Ejecutivo</h3>
        <p className="text-sm italic text-muted-foreground mb-2">Un vistazo general al desempeño del trimestre.</p>
      </div>
      <ExecutiveSummary quarterData={quarterData} />
      <Separator className="my-6" />

      <div className="text-center">
        <h3 className="font-bold text-lg mb-1">Marco Institucional</h3>
        <p className="text-sm italic text-muted-foreground mb-2">Misión, Visión, Valores y Ejes Estratégicos que guían al Ministerio.</p>
      </div>
      <InstitutionalFrameworkSection />
      <StrategicAxesSection />
      <Separator className="my-6" />

      <div className="text-center">
        <h3 className="font-bold text-lg mb-1">Aspectos Metodológicos</h3>
        <p className="text-sm italic text-muted-foreground mb-2">Cómo se recopiló y analizó la información para este informe.</p>
      </div>
      <MethodologySection />
      <Separator className="my-6" />

      <div className="text-center">
        <h3 className="font-bold text-lg mb-1">Análisis General del Cumplimiento del POA</h3>
        <p className="text-sm italic text-muted-foreground mb-2">Evaluación del desempeño de las áreas misionales y transversales.</p>
      </div>
      <PoaComplianceAnalysis quarterData={quarterData} projects={projects} isPrinting={isPrinting} />
      <Separator className="my-6" />

      <div className="text-center">
        <h3 className="font-bold text-lg mb-1">Matrices de Levantamiento de Actividades Trimestrales</h3>
        <p className="text-sm italic text-muted-foreground mb-2">Detalle de las actividades y metas por cada área.</p>
      </div>

      <div className="mt-4">
        <h4 className="font-semibold text-base mb-2 text-center">Áreas Misionales</h4>
        {misionalAreas.map(area => (
          <AreaActivityMatrix key={area.id} area={area} quarter={quarterData.quarter} projects={projects} monitoringData={quarterData.monitoringData} isPrinting={isPrinting} isScreenView={isScreenView} />
        ))}
      </div>
      
      <div className="mt-4">
        <h4 className="font-semibold text-base mb-2 text-center">Áreas Transversales</h4>
        {transversalAreas.map(area => (
          <AreaActivityMatrix key={area.id} area={area} quarter={quarterData.quarter} projects={projects} monitoringData={quarterData.monitoringData} isPrinting={isPrinting} isScreenView={isScreenView} />
        ))}
      </div>
    </>
  );

  if (isPrinting) {
      return (
          <div className="print-container">
              <CommonHeader quarter={quarterData.quarter} year={quarterData.year} />
              <main>
                  {content}
              </main>
          </div>
      )
  }

  return (
    <div className="space-y-6">
        {content}
    </div>
  );
}
