
'use client';

import React from 'react';
import { MinistryLogo } from '@/components/ministry-logo';
import { Bar, BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

type QuarterData = {
    totalProgrammedGoals: number;
    extraExecutedGoals: number;
    totalProjects: number;
    completedProjectsCount: number;
    inProgressProjectsCount: number;
    positiveProgressProjects: string[];
    highCompliancePercentage: number;
    mediumCompliancePercentage: number;
    lowCompliancePercentage: number;
    highComplianceProgrammed: number;
    highComplianceNonProgrammed: number;
    mediumComplianceProgrammed: number;
    lowComplianceProgrammed: number;
    allGoalsInQuarter: number;
    quarter: '1' | '2' | '3' | '4';
    year: number;
    missionGoals: number;
    transversalGoals: number;
};

const CommonHeader = ({ quarter, year }: { quarter: string, year: number }) => (
    <header className="mb-4">
       <div className="flex flex-col items-center justify-center p-2 text-center ministry-logo-print">
        <MinistryLogo className="h-24 w-24" />
        <div className="flex flex-col items-center mt-2">
            <p className="font-artifex font-extralight" style={{ fontSize: '10px', letterSpacing: '0.15em' }}>GOBIERNO DE LA</p>
            <p className="font-artifex font-medium" style={{ fontSize: '12px', letterSpacing: '0.15em' }}>REPÚBLICA DOMINICANA</p>
            <hr className="w-16 my-1" style={{ borderTopWidth: '2px' }} />
            <p className="font-artifex font-medium" style={{ fontSize: '12px', letterSpacing: '0.1em' }}>MINISTERIO DE CULTURA</p>
        </div>
       </div>
        <div className="mt-4">
            <h1 className="font-bold text-lg text-center">Informe de Seguimiento del Plan Operativo Anual (POA)</h1>
            <h2 className="text-center font-bold">Trimestre {quarter}, {year}</h2>
        </div>
    </header>
);

const ExecutiveSummary = ({ quarterData }: { quarterData: QuarterData }) => {
    return (
        <div className="report-section mb-4">
            <h3 className="font-bold text-base mb-2 text-center">RESUMEN EJECUTIVO</h3>
            <p>
                El presente informe de monitoreo del Plan Operativo Anual (POA) evalúa la ejecución de metas programadas por las áreas misionales y transversales del Ministerio de Cultura (MINC) durante el <strong>Trimestre {quarterData.quarter} de {quarterData.year}</strong>. 
                En el POA, las áreas establecieron un total de <strong>{quarterData.totalProgrammedGoals}</strong> metas para este periodo ({quarterData.missionGoals} misionales + {quarterData.transversalGoals} transversales), ejecutándose además <strong>{quarterData.extraExecutedGoals}</strong> metas adicionales no previstas.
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
        </div>
    );
};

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

const PoaComplianceAnalysis = ({ quarterData }: { quarterData: QuarterData }) => {
    const barChartData = [
        { name: '85% a 100%', value: quarterData.highCompliancePercentage, color: '#2ca02c' },
        { name: '60% a 84%', value: quarterData.mediumCompliancePercentage, color: '#ffdd57' },
        { name: '0% a 59%', value: quarterData.lowCompliancePercentage, color: '#d62728' },
    ];
    
    return (
        <div className="report-section">
            <h3 className="font-bold text-base mb-2 text-center">ANÁLISIS GENERAL DEL CUMPLIMIENTO DEL POA</h3>
            <p>
                Del total de <strong>{quarterData.totalProjects}</strong> proyectos contemplados en el Plan Anual Operativo (POA) para el año {quarterData.year},
                fueron programadas <strong>{quarterData.totalProgrammedGoals}</strong> metas específicamente para el tramo del Trimestre {quarterData.quarter}.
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
                            <td className="border p-1 text-center bg-green-500/80 text-white font-bold bg-green-cell">{quarterData.highCompliancePercentage.toFixed(2)}%</td>
                        </tr>
                         <tr>
                            <td className="border p-1 text-center">60% a 84%</td>
                            <td className="border p-1 text-center">{quarterData.mediumComplianceProgrammed}</td>
                            <td className="border p-1 text-center">0</td>
                            <td className="border p-1 text-center bg-yellow-500/80 text-black font-bold bg-yellow-cell">{quarterData.mediumCompliancePercentage.toFixed(2)}%</td>
                        </tr>
                         <tr>
                            <td className="border p-1 text-center">0% a 59%</td>
                            <td className="border p-1 text-center">{quarterData.lowComplianceProgrammed}</td>
                            <td className="border p-1 text-center">0</td>
                            <td className="border p-1 text-center bg-red-500/80 text-white font-bold bg-red-cell">{quarterData.lowCompliancePercentage.toFixed(2)}%</td>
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

interface PoaReportLayoutProps {
  quarterData: QuarterData;
  children: React.ReactNode;
}

export function PoaReportLayout({ quarterData, children }: PoaReportLayoutProps) {
  return (
    <div className="print-container">
        <CommonHeader quarter={quarterData.quarter} year={quarterData.year} />
        <main>
            <ExecutiveSummary quarterData={quarterData} />
            <div className="page-break"></div>
            <MethodologySection />
            <div className="page-break"></div>
            <PoaComplianceAnalysis quarterData={quarterData} />
            <div className="page-break"></div>
            {children}
        </main>
    </div>
  );
}

// Assign sub-components for individual use
PoaReportLayout.ExecutiveSummary = ExecutiveSummary;
PoaReportLayout.MethodologySection = MethodologySection;
PoaReportLayout.PoaComplianceAnalysis = PoaComplianceAnalysis;
