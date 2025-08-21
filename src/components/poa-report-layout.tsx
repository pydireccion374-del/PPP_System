
'use client';

import React from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { MinistryLogo } from '@/components/ministry-logo';
import { Bar, BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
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
        <Card className="report-section">
          <CardContent className="pt-6">
            <p className="text-justify mb-4">
                El presente informe de monitoreo del Plan Operativo Anual (POA) evalúa la ejecución de metas programadas por las áreas misionales y transversales del Ministerio de Cultura (MINC) durante el <strong>Trimestre {quarterData.quarter} de {quarterData.year}</strong>. 
                En el POA, las áreas establecieron un total de <strong>{quarterData.totalProgrammedGoals}</strong> metas para este periodo ({totalMissionGoals} misionales + {totalTransversalGoals} transversales), ejecutándose además <strong>{quarterData.extraExecutedGoals}</strong> metas adicionales no previstas.
            </p>
            <p className="text-justify">
                Del total de <strong>{quarterData.totalProjects}</strong> proyectos programados, hasta la fecha <strong>{quarterData.completedProjectsCount}</strong> han sido completados y <strong>{quarterData.inProgressProjectsCount}</strong> se encuentran en ejecución.
                A continuación, se destacan aquellos que han presentado un avance positivo:
            </p>
            {quarterData.positiveProgressProjects.length > 0 ? (
                 <ul className="project-list list-disc pl-5 mt-2">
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
    <Card className="report-section">
      <CardHeader>
        <CardTitle className="text-center">Marco Estratégico Institucional</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
                <h4 className="font-bold text-sm mb-1">Misión</h4>
                <p className="text-justify">
                    Conducir el Sistema Nacional de Cultura, mediante la formulación y aplicación de políticas públicas, de manera eficiente, participativa, inclusiva y diversa, salvaguardando el patrimonio cultural, las manifestaciones creativas y los derechos culturales.
                </p>
            </div>
            <div>
                <h4 className="font-bold text-sm mb-1">Visión</h4>
                <p className="text-justify">
                    Ser una institución cohesionada, fortalecida, moderna, y eficaz que responda a los desafíos del desarrollo cultural sostenible a través de la participación de todos los sectores con iniciativas innovadoras y creativas que propicien la cultura como un ente de desarrollo.
                </p>
            </div>
        </div>
        <div className="mt-4">
            <h4 className="font-bold text-sm mb-2 text-center">Valores</h4>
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
      <Card className="report-section">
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
         <p className="text-justify mb-4">
            Para evaluar el segundo trimestre del POA, la Dirección de Planificación y Desarrollo solicitó a
            todas las áreas responsables de los resultados institucionales que presentaran sus reportes de
            ejecución, tanto de actividades programadas como no programadas. Este insumo permitió valorar
            el cumplimiento de metas y los productos entregados.
        </p>
        <p className="text-justify mb-4">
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
        <p className="text-justify my-4">
           Un valor de cero (0) en 'Metas Programadas' indica que no hubo planificación para ese producto en el trimestre correspondiente.
        </p>
         <div className="overflow-x-auto">
             <table className="semaforo-table mx-auto">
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
                        <td className="border p-1 text-center"><div className="semaforo-legend bg-green-500"></div></td>
                    </tr>
                     <tr>
                        <td className="border p-1 text-center">60% a 84%</td>
                        <td className="border p-1 text-center">Medio</td>
                        <td className="border p-1 text-center"><div className="semaforo-legend bg-yellow-400"></div></td>
                    </tr>
                     <tr>
                        <td className="border p-1 text-center">0% a 59%</td>
                        <td className="border p-1 text-center">Bajo</td>
                        <td className="border p-1 text-center"><div className="semaforo-legend bg-red-500"></div></td>
                    </tr>
                </tbody>
            </table>
         </div>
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
        <Card className="mt-4 report-section">
          <CardHeader>
            <CardTitle className="text-center">{title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-justify mb-4">
                Durante el año {year}, las áreas {type === 'misional' ? 'misionales' : 'transversales'} del Ministerio de Cultura incluyeron un total de
                {' '}{areaProjectsCount} productos en el Plan Operativo Anual (POA). En este contexto, se
                programaron {data.totalProgrammed} metas específicas para su ejecución en el segundo trimestre (abril a
                junio). Además, se ejecutaron {data.totalExecutedNonProgrammed} metas adicionales no previstas inicialmente.
            </p>
            <h5 className="font-bold text-sm my-2">NIVEL DE CUMPLIMIENTO</h5>
            <p className="text-justify mb-4">El análisis del grado de avance de estas metas revela lo siguiente:</p>
            <ul className="list-disc pl-5 space-y-2">
                <li><strong>Alto cumplimiento (85% - 100%):</strong> Un {data.highCompliancePercentage.toFixed(2)}% de las metas, tanto planificadas como no planificadas, alcanzaron un nivel de ejecución alto. Esto refleja un desempeño destacado en la implementación de las acciones previstas.</li>
                <li><strong>Cumplimiento medio (60% - 84%):</strong> {data.mediumCompliancePercentage.toFixed(2)}% de las metas se encuentran en este rango, lo que indica que no hubo metas con un avance intermedio.</li>
                <li><strong>Bajo cumplimiento (0% - 59%):</strong> El {data.lowCompliancePercentage.toFixed(2)}% restante de las metas muestra un nivel bajo de avance, lo cual representa un área de oportunidad significativa para mejorar la eficiencia y efectividad en la ejecución de las actividades.</li>
            </ul>

            <div className="flex flex-col gap-8 items-center mt-6">
                <div className="h-80 w-full chart-container-print">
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
                 <div className="overflow-x-auto w-full">
                    <table className="analysis-table mx-auto">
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
            </div>
          </CardContent>
        </Card>
    );
};


const PoaComplianceAnalysis = ({ quarterData, projects, isPrinting }: { quarterData: QuarterData, projects: Project[], isPrinting?: boolean }) => {
    return (
        <Card className="report-section">
            <CardHeader>
                <CardTitle className="text-center">Análisis General del Cumplimiento del POA</CardTitle>
            </CardHeader>
            <CardContent>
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

const AreaActivityMatrix = ({ area, quarter, projects, monitoringData, isPrinting }: { area: AreaDetails, quarter: '1'|'2'|'3'|'4', projects: Project[], monitoringData: Record<string, PoaMonitoringData['quarters']>, isPrinting?: boolean }) => {
    const areaProjects = projects.filter(p => p.area === area.name);
    
    const subProductsForArea = areaProjects.flatMap(project => 
        (project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct]).map(sp => ({
            project,
            subProduct: sp,
            data: monitoringData[`${project.id}-${sp.id}`]?.[quarter]
        }))
    );
    
    const programmedGoalsCount = subProductsForArea.filter(item => item.data && item.data.programmed >= 1).length;
    const executedGoalsCount = subProductsForArea.filter(item => item.data && item.data.executed >= 1).length;

    const completionPercentage = programmedGoalsCount > 0 ? (executedGoalsCount / programmedGoalsCount) * 100 : (executedGoalsCount > 0 ? 100 : 0);
    
    const getArticle = (areaName: string) => {
        if (areaName.startsWith("Dirección") || areaName.startsWith("Comisión") || areaName.startsWith("Oficina") || areaName.startsWith("Gobernación")) return "La";
        if (areaName.startsWith("Viceministerio")) return "El";
        return "El/La";
    };

    return (
        <Card className="mb-4 report-section">
            <CardHeader>
                <CardTitle className="font-bold text-base mb-2 uppercase">{area.name}</CardTitle>
                 <p className="text-sm text-justify text-muted-foreground">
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
                                    const effectiveQuarterData = quarterData || { programmed: 0, executed: 0, status: 'Sin Avance' };
                                    
                                    const isInactive = effectiveQuarterData.programmed === 0 && effectiveQuarterData.executed === 0;

                                    if (isPrinting && isInactive) return null;

                                    let executionPercentage = 0;
                                    if (effectiveQuarterData.programmed > 0) {
                                        executionPercentage = Math.round((effectiveQuarterData.executed / effectiveQuarterData.programmed) * 100);
                                    } else if (effectiveQuarterData.executed > 0) {
                                        executionPercentage = 100;
                                    }

                                    return (
                                        <TableRow key={`${project.id}-${sp.id}`}>
                                            <TableCell className="font-medium">{project.name}</TableCell>
                                            <TableCell>{sp.name || 'N/A'}</TableCell>
                                            <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                                            <TableCell className="text-center">{sp.annualGoal || 'N/A'}</TableCell>
                                            <TableCell className="text-center">{isInactive ? 'N/A' : effectiveQuarterData.programmed}</TableCell>
                                            <TableCell className="text-center">{isInactive ? 'N/A' : effectiveQuarterData.executed}</TableCell>
                                            <TableCell className="text-center">
                                                {isInactive ? 'N/A' : (
                                                    <div className="flex items-center justify-center gap-2">
                                                        <span>{executionPercentage}%</span>
                                                        <Progress value={executionPercentage} className="w-20" />
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell className={cn("text-center", getStatusColor(effectiveQuarterData.status))}>{effectiveQuarterData.status}</TableCell>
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
        <Accordion type="multiple" defaultValue={['item-1', 'item-2', 'item-3', 'item-4', 'item-5']} className="w-full">
            <AccordionItem value="item-1">
                <AccordionTrigger>
                    <div className="flex-1 text-center">
                        <h3 className="font-bold text-lg">Resumen Ejecutivo</h3>
                        <p className="text-sm italic text-muted-foreground font-normal">Un vistazo general al desempeño del trimestre.</p>
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                    <ExecutiveSummary quarterData={quarterData} />
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2">
                <AccordionTrigger>
                    <div className="flex-1 text-center">
                        <h3 className="font-bold text-lg">Marco Institucional</h3>
                         <p className="text-sm italic text-muted-foreground font-normal">Misión, Visión, Valores y Ejes Estratégicos que guían al Ministerio.</p>
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                    <div className="space-y-6">
                        <InstitutionalFrameworkSection />
                        <StrategicAxesSection />
                    </div>
                </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-3">
                 <AccordionTrigger>
                    <div className="flex-1 text-center">
                        <h3 className="font-bold text-lg">Aspectos Metodológicos</h3>
                        <p className="text-sm italic text-muted-foreground font-normal">Cómo se recopiló y analizó la información para este informe.</p>
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                     <MethodologySection />
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4">
                 <AccordionTrigger>
                    <div className="flex-1 text-center">
                        <h3 className="font-bold text-lg">Análisis General del Cumplimiento del POA</h3>
                        <p className="text-sm italic text-muted-foreground font-normal">Evaluación del desempeño de las áreas misionales y transversales.</p>
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                    <PoaComplianceAnalysis quarterData={quarterData} projects={projects} isPrinting={isPrinting} />
                </AccordionContent>
            </AccordionItem>
            
             <AccordionItem value="item-5">
                 <AccordionTrigger>
                    <div className="flex-1 text-center">
                        <h3 className="font-bold text-lg">Matrices de Levantamiento de Actividades Trimestrales</h3>
                        <p className="text-sm italic text-muted-foreground font-normal">Detalle de las actividades y metas por cada área.</p>
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                    <Accordion type="multiple" className="w-full">
                        <AccordionItem value="misional-areas">
                            <AccordionTrigger>
                                <h4 className="font-semibold text-base">Áreas Misionales</h4>
                            </AccordionTrigger>
                            <AccordionContent>
                                {misionalAreas.map(area => (
                                    <AreaActivityMatrix key={area.id} area={area} quarter={quarterData.quarter} projects={projects} monitoringData={quarterData.monitoringData} isPrinting={isPrinting} />
                                ))}
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="transversal-areas">
                            <AccordionTrigger>
                                 <h4 className="font-semibold text-base">Áreas Transversales</h4>
                            </AccordionTrigger>
                            <AccordionContent>
                                {transversalAreas.map(area => (
                                    <AreaActivityMatrix key={area.id} area={area} quarter={quarterData.quarter} projects={projects} monitoringData={quarterData.monitoringData} isPrinting={isPrinting} />
                                ))}
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    </>
    );

  if (isPrinting) {
      return (
          <div className="print-container">
              <CommonHeader quarter={quarterData.quarter} year={quarterData.year} />
              <main className="space-y-6">
                <div>
                  <h3 className="font-bold text-lg mb-1 text-center">Resumen Ejecutivo</h3>
                  <ExecutiveSummary quarterData={quarterData} />
                </div>
                <Separator />
                <div>
                  <h3 className="font-bold text-lg mb-1 text-center">Marco Institucional</h3>
                  <div className="space-y-6">
                      <InstitutionalFrameworkSection />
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
                  <h3 className="font-bold text-lg mb-1 text-center">Análisis General del Cumplimiento del POA</h3>
                   <PoaComplianceAnalysis quarterData={quarterData} projects={projects} isPrinting={isPrinting} />
                </div>
                <Separator />
                <div>
                  <h3 className="font-bold text-lg mb-1 text-center">Matrices de Levantamiento de Actividades Trimestrales</h3>
                  <div className="mt-4">
                    <h4 className="font-semibold text-base mb-2 text-center">Áreas Misionales</h4>
                    {misionalAreas.map(area => (
                      <AreaActivityMatrix key={area.id} area={area} quarter={quarterData.quarter} projects={projects} monitoringData={quarterData.monitoringData} isPrinting={isPrinting} />
                    ))}
                  </div>
                  <div className="mt-4">
                    <h4 className="font-semibold text-base mb-2 text-center">Áreas Transversales</h4>
                    {transversalAreas.map(area => (
                      <AreaActivityMatrix key={area.id} area={area} quarter={quarterData.quarter} projects={projects} monitoringData={quarterData.monitoringData} isPrinting={isPrinting} />
                    ))}
                  </div>
                </div>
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
