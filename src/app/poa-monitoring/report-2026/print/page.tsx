'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Printer } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  getAreas,
  getPoaMonitoringData,
  getPoaReportJustifications,
  getProjects,
  getRequests,
  savePoaReportJustifications,
} from '@/lib/data';
import {
  buildAreaSummaryText,
  buildMonitoringMap2026,
  computeReport2026Data,
  formatCurrencyDop,
  getPerformanceLevel,
  INSTITUTIONAL_VALUES,
  QUARTER_LABELS_LONG,
  QUARTER_LABELS_SHORT,
  REPORT_YEAR,
  resolveJustificationText,
  STRATEGIC_AXES_DATA,
  type ComplianceStats,
  type ReportQuarter,
  type ReportTabId,
} from '@/lib/poa-report-2026';
import type { AreaDetails, BudgetRequest, PoaMonitoringData, Project } from '@/lib/types';

function PrintContent() {
  const searchParams = useSearchParams();
  const quarterParam = searchParams.get('quarter') || '1';
  const autoprint = searchParams.get('autoprint') === '1';

  const tab: ReportTabId =
    quarterParam === '1' ||
    quarterParam === '2' ||
    quarterParam === '3' ||
    quarterParam === '4' ||
    quarterParam === 'general'
      ? quarterParam
      : '1';

  const [projects, setProjects] = useState<Project[]>([]);
  const [areas, setAreas] = useState<AreaDetails[]>([]);
  const [requests, setRequests] = useState<BudgetRequest[]>([]);
  const [monitoringRecords, setMonitoringRecords] = useState<PoaMonitoringData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [justifications, setJustifications] = useState<Record<string, string>>({});

  const pendingSaveRef = useRef<Record<string, string>>({});
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasAutoPrintedRef = useRef(false);

  const flushJustifications = useCallback(async () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const pending = { ...pendingSaveRef.current };
    pendingSaveRef.current = {};
    if (Object.keys(pending).length === 0) return;

    try {
      await savePoaReportJustifications(REPORT_YEAR, pending);
    } catch {
      // Keep localStorage copy silently in print view
    }
  }, []);

  useEffect(() => {
    return () => {
      void flushJustifications();
    };
  }, [flushJustifications]);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const [allProjects, monitoring, fetchedAreas, fetchedRequests, remoteJustifications] =
          await Promise.all([
            getProjects(),
            getPoaMonitoringData(REPORT_YEAR),
            getAreas(),
            getRequests(),
            getPoaReportJustifications(REPORT_YEAR),
          ]);

        setProjects(allProjects.filter((p) => p.year === REPORT_YEAR));
        setMonitoringRecords(monitoring);
        setAreas(fetchedAreas);
        setRequests(fetchedRequests);

        let localJustifications: Record<string, string> = {};
        try {
          const saved = localStorage.getItem('justifications_2026');
          if (saved) localJustifications = JSON.parse(saved);
        } catch {
          // Ignore invalid JSON
        }

        const merged = { ...localJustifications, ...remoteJustifications };
        setJustifications(merged);
        try {
          localStorage.setItem('justifications_2026', JSON.stringify(merged));
        } catch {
          // Ignore quota errors
        }
      } finally {
        setIsLoading(false);
      }
    }
    void fetchData();
  }, []);

  const updateJustification = (key: string, text: string) => {
    setJustifications((prev) => {
      const next = { ...prev, [key]: text };
      try {
        localStorage.setItem('justifications_2026', JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });

    pendingSaveRef.current[key] = text;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      void flushJustifications();
    }, 600);
  };

  const monitoringData = useMemo(
    () => buildMonitoringMap2026(projects, monitoringRecords, REPORT_YEAR),
    [projects, monitoringRecords]
  );

  const reportData = useMemo(
    () => computeReport2026Data(projects, areas, monitoringData, tab, requests, REPORT_YEAR),
    [projects, areas, monitoringData, tab, requests]
  );

  useEffect(() => {
    if (!isLoading && projects.length > 0 && autoprint && !hasAutoPrintedRef.current) {
      hasAutoPrintedRef.current = true;
      const timer = setTimeout(() => window.print(), 900);
      return () => clearTimeout(timer);
    }
  }, [isLoading, projects.length, autoprint]);

  if (isLoading) {
    return (
      <div className="p-10 max-w-4xl mx-auto space-y-4">
        <Skeleton className="h-10 w-80 mx-auto" />
        <Skeleton className="h-6 w-60 mx-auto" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const {
    isAnnual,
    periodLabel,
    missionAreaNames,
    transversalAreaNames,
    missionCompliance,
    transversalCompliance,
    overallCompliance,
    summaryKpis,
    topProducts,
    highHighlightProjects,
    lowHighlightProjects,
    quarterlyEvolution,
    budgetCrossRef,
  } = reportData;

  const generationDate = new Date().toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const statusStyle = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      Completado: { bg: '#d1fae5', color: '#065f46' },
      'Meta Cumplida': { bg: '#ccfbf1', color: '#115e59' },
      'En Ejecución': { bg: '#dbeafe', color: '#1e40af' },
      Retrasado: { bg: '#fef3c7', color: '#92400e' },
      Planificado: { bg: '#f3f4f6', color: '#374151' },
      'Sin Ejecución': { bg: '#fee2e2', color: '#991b1b' },
      Cancelado: { bg: '#e5e7eb', color: '#6b7280' },
      Pospuesto: { bg: '#ede9fe', color: '#5b21b6' },
      'No Reportado': { bg: '#f4f4f5', color: '#3f3f46' },
    };
    return map[status] || { bg: '#f3f4f6', color: '#374151' };
  };

  const complianceSections: { title: string; comp: ComplianceStats; isOverview: boolean }[] = [
    { title: '5.1 Resumen General de Ejecución', comp: overallCompliance, isOverview: true },
    { title: '5.2 Áreas Misionales', comp: missionCompliance, isOverview: false },
    { title: '5.3 Áreas Transversales', comp: transversalCompliance, isOverview: false },
  ];

  return (
    <div className="print-report">
      {/* ── Toolbar (hidden during print) ── */}
      <div className="no-print toolbar">
        <div className="toolbar-left">
          <Link href={`/poa-monitoring/report-2026?tab=${tab}`} className="toolbar-back">
            <ArrowLeft style={{ width: '15px', height: '15px' }} />
            Volver al Informe
          </Link>
          <span>Vista Previa de Impresión — Informe POA {REPORT_YEAR}</span>
        </div>
        <button type="button" onClick={() => window.print()}>
          <Printer style={{ width: '15px', height: '15px', display: 'inline', marginRight: '6px' }} />
          Generar PDF / Imprimir
        </button>
      </div>

      {/* ══════════════ PORTADA ══════════════ */}
      <section className="cover">
        <Image
          src="/logoimpre/Imagen1.png"
          alt="Logo Ministerio de Cultura"
          width={180}
          height={90}
          className="cover-logo"
          referrerPolicy="no-referrer"
          priority
        />
        <h1>Informe de Seguimiento del</h1>
        <h1>Plan Operativo Anual (POA) {REPORT_YEAR}</h1>
        <div className="cover-divider" />
        <p className="cover-period">
          {isAnnual
            ? 'Reporte de Gestión Anual'
            : QUARTER_LABELS_LONG[tab as ReportQuarter]}
        </p>
        <div className="cover-footer">
          <p>
            <strong>Elaborado por:</strong>
          </p>
          <p>Dirección de Planificación y Desarrollo</p>
          <p>Departamento Formulación, Monitoreo y Evaluación de Planes, Programas y Proyectos</p>
          <p className="cover-date">Santo Domingo, D.N. — {generationDate}</p>
        </div>
      </section>

      {/* ══════════════ ÍNDICE ══════════════ */}
      <section className="page-break" style={{ page: 'toc-page' } as React.CSSProperties}>
        <h2 className="section-title">Índice</h2>
        <ul className="toc">
          {[
            { title: '1. Resumen Ejecutivo', page: '1' },
            { title: '2. Marco Institucional', page: '2' },
            { title: '3. Ejes Estratégicos', page: '3' },
            { title: '4. Aspectos Metodológicos', page: '4' },
            { title: '5. Análisis del Cumplimiento del POA', page: '5' },
            { title: '\u00A0\u00A0\u00A0 5.1 Resumen General de Ejecución', page: '5' },
            { title: '\u00A0\u00A0\u00A0 5.2 Áreas Misionales', page: '6' },
            { title: '\u00A0\u00A0\u00A0 5.3 Áreas Transversales', page: '7' },
            { title: '6. Desempeño Físico y Presupuestario por Área', page: '8' },
            { title: '7. Matrices de Actividades por Área', page: '9' },
            { title: '\u00A0\u00A0\u00A0 7.1 Áreas Misionales', page: '9' },
            { title: '\u00A0\u00A0\u00A0 7.2 Áreas Transversales', page: '30' },
          ].map(({ title, page }, i) => (
            <li key={i}>
              <span className="toc-title">{title}</span>
              <span className="toc-dots" />
              <input type="text" defaultValue={page} className="toc-page" />
            </li>
          ))}
        </ul>
      </section>

      {/* ══════════════ 1. RESUMEN EJECUTIVO ══════════════ */}
      <section className="page-break">
        <h2 className="section-title">1. Resumen Ejecutivo</h2>
        <div className="kpi-grid">
          {[
            { v: summaryKpis.total, l: 'Proyectos' },
            { v: summaryKpis.completed, l: 'Completados' },
            { v: summaryKpis.inProgress, l: 'En Ejecución' },
            { v: `${summaryKpis.quarterlyExecution.toFixed(1)}%`, l: 'Ejecución General' },
          ].map(({ v, l }) => (
            <div key={l} className="kpi-card">
              <div className="kpi-value">{v}</div>
              <div className="kpi-label">{l}</div>
            </div>
          ))}
        </div>
        <p>
          El presente informe evalúa la ejecución del Plan Operativo Anual (POA) {REPORT_YEAR} del
          Ministerio de Cultura (MINC) durante <strong>{periodLabel.toLowerCase()}</strong>. Las
          áreas misionales y transversales registraron un total de{' '}
          <strong>{overallCompliance.totalP}</strong> metas programadas activas, con{' '}
          <strong>{overallCompliance.totalNP}</strong> metas adicionales ejecutadas sin programación
          previa.
        </p>
        <p>
          Del total de <strong>{summaryKpis.total}</strong> proyectos institucionales en el POA,{' '}
          <strong>{summaryKpis.completed}</strong> han alcanzado su cumplimiento y{' '}
          <strong>{summaryKpis.inProgress}</strong> se encuentran en proceso de ejecución. La
          ejecución general del período es de{' '}
          <strong>{summaryKpis.quarterlyExecution.toFixed(2)}%</strong>.
        </p>

        {topProducts.length > 0 && (
          <div style={{ marginTop: '16px', fontSize: '9pt' }}>
            <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>
              Productos destacados con ejecución alta (&gt;80%) durante {periodLabel.toLowerCase()}:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {topProducts.map((p, i) => (
                <div
                  key={`${p.projectId}-${p.subProductId}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        backgroundColor: '#0D2D50',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '8.5pt',
                        fontWeight: 'bold',
                        flexShrink: 0,
                        WebkitPrintColorAdjust: 'exact',
                        printColorAdjust: 'exact',
                      }}
                    >
                      {i + 1}
                    </div>
                    <div style={{ lineHeight: '1.25' }}>
                      <strong>{p.projName}</strong> / {p.spName}
                    </div>
                  </div>
                  <span
                    style={{
                      backgroundColor: '#d1fae5',
                      color: '#065f46',
                      padding: '1px 7px',
                      borderRadius: '4px',
                      fontSize: '8pt',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {p.pct.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {isAnnual && (
          <div style={{ marginTop: '20px' }}>
            <h3>Evolución Comparativa Trimestral (T1 – T4)</h3>
            <table>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Trimestre</th>
                  <th>Proy. Activos</th>
                  <th>Completados</th>
                  <th>En Ejecución</th>
                  <th>Metas Prog.</th>
                  <th>No Previstas</th>
                  <th>% Ejecución</th>
                </tr>
              </thead>
              <tbody>
                {quarterlyEvolution.map((q) => (
                  <tr key={q.quarter}>
                    <td style={{ textAlign: 'left', fontWeight: 600 }}>
                      {QUARTER_LABELS_SHORT[q.quarter]}
                    </td>
                    <td className="center">{q.activeProjects}</td>
                    <td className="center">{q.completedProjects}</td>
                    <td className="center">{q.inProgressProjects}</td>
                    <td className="center">{q.programmedGoals}</td>
                    <td className="center">{q.unprogrammedGoals}</td>
                    <td className="center bold">{q.executionPct.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3>Resumen de Ejecución Financiera {REPORT_YEAR}</h3>
            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-value" style={{ fontSize: '11pt' }}>
                  {formatCurrencyDop(budgetCrossRef.totalAssigned)}
                </div>
                <div className="kpi-label">Presupuesto Asignado</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-value" style={{ fontSize: '11pt' }}>
                  {formatCurrencyDop(budgetCrossRef.totalRequested)}
                </div>
                <div className="kpi-label">Monto Solicitado</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-value" style={{ fontSize: '11pt' }}>
                  {formatCurrencyDop(budgetCrossRef.totalApproved)}
                </div>
                <div className="kpi-label">Monto Aprobado</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-value" style={{ fontSize: '12pt' }}>
                  {budgetCrossRef.overallFinancialPct !== null
                    ? `${budgetCrossRef.overallFinancialPct.toFixed(1)}%`
                    : 'N/A'}
                </div>
                <div className="kpi-label">Ejecución Financiera</div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ══════════════ 2. MARCO INSTITUCIONAL ══════════════ */}
      <section className="page-break">
        <h2 className="section-title">2. Marco Institucional</h2>
        <h3>Misión</h3>
        <p>
          Conducir el Sistema Nacional de Cultura, mediante la formulación y aplicación de políticas
          públicas, de manera eficiente, participativa, inclusiva y diversa, salvaguardando el
          patrimonio cultural, las manifestaciones creativas y los derechos culturales.
        </p>
        <h3>Visión</h3>
        <p>
          Ser una institución cohesionada, fortalecida, moderna y eficaz que responda a los desafíos
          del desarrollo cultural sostenible a través de la participación de todos los sectores con
          iniciativas innovadoras y creativas.
        </p>
        <h3>Valores</h3>
        <p>
          {INSTITUTIONAL_VALUES.map((v) => (
            <React.Fragment key={v}>
              <br /> • {v}
            </React.Fragment>
          ))}
        </p>
      </section>

      {/* ══════════════ 3. EJES ESTRATÉGICOS ══════════════ */}
      <section className="page-break">
        <h2 className="section-title">3. Ejes Estratégicos</h2>
        <table
          style={{
            width: '100%',
            marginBottom: '20px',
            fontSize: '9pt',
            pageBreakInside: 'auto',
            borderCollapse: 'collapse',
          }}
        >
          <thead>
            <tr>
              <th
                style={{
                  width: '40%',
                  textAlign: 'left',
                  backgroundColor: '#f1f5f9',
                  color: '#0D2D50',
                  padding: '8px',
                  border: '1px solid #d1d5db',
                }}
              >
                Ejes Estratégicos
              </th>
              <th
                style={{
                  width: '60%',
                  textAlign: 'left',
                  backgroundColor: '#f1f5f9',
                  color: '#0D2D50',
                  padding: '8px',
                  border: '1px solid #d1d5db',
                }}
              >
                Objetivos Estratégicos
              </th>
            </tr>
          </thead>
          <tbody>
            {STRATEGIC_AXES_DATA.map((item, idx) => (
              <tr
                key={item.axis}
                style={idx % 2 === 1 ? { backgroundColor: '#f9fafb' } : undefined}
              >
                <td style={{ verticalAlign: 'top', padding: '8px', border: '1px solid #d1d5db' }}>
                  <strong>{item.axis}</strong>
                </td>
                <td style={{ verticalAlign: 'top', padding: '8px', border: '1px solid #d1d5db' }}>
                  {item.objectives.map((obj, oi) => (
                    <div
                      key={obj}
                      style={
                        oi < item.objectives.length - 1 ? { marginBottom: '4px' } : undefined
                      }
                    >
                      {obj}
                    </div>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* ══════════════ 4. METODOLOGÍA ══════════════ */}
      <section className="page-break">
        <h2 className="section-title">4. Aspectos Metodológicos</h2>
        <p>
          Para evaluar el período, la Dirección de Planificación y Desarrollo solicitó a todas las
          áreas responsables sus reportes de ejecución de actividades. Para garantizar una medición
          objetiva y evitar que proyectos con grandes volúmenes de metas distorsionen el promedio
          global, el cálculo de ejecución se rige por un método de{' '}
          <strong>Promedio de Porcentajes Individuales</strong>, ejecutado en tres niveles:
        </p>
        <div style={{ marginLeft: '16px', marginBottom: '16px', fontSize: '10pt' }}>
          <p style={{ marginBottom: '6px' }}>
            <strong>1. Nivel de Meta:</strong> Se calcula el cumplimiento de cada sub-producto de
            forma individual (ejecutado/programado), aplicando un tope del 100% para evitar que
            sobre-ejecuciones en una meta compensen artificialmente la inactividad en otra.
          </p>
          <p style={{ marginBottom: '6px' }}>
            <strong>2. Nivel de Proyecto:</strong> El avance de cada proyecto se obtiene promediando
            los porcentajes alcanzados por sus respectivos sub-productos activos (excluyendo metas
            canceladas o pospuestas).
          </p>
          <p>
            <strong>3. Nivel Institucional:</strong> La cifra final de cumplimiento es el resultado
            de promediar el avance de todos los proyectos institucionales vigentes.
          </p>
        </div>
        <p>
          Este método asegura que cada proyecto tenga un peso equivalente en la evaluación final,
          proporcionando una visión fiel del progreso de la gestión institucional. Los resultados se
          clasifican cualitativamente utilizando la siguiente{' '}
          <strong>Tabla de Semaforización</strong>:
        </p>
        <table className="methodology-table">
          <caption>Tabla de Semaforización</caption>
          <thead>
            <tr>
              <th>Rango</th>
              <th>Nivel</th>
              <th>Color</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>85% – 100%</td>
              <td>Alto</td>
              <td className="center">
                <span className="dot dot-green" />
              </td>
            </tr>
            <tr>
              <td>60% – 84%</td>
              <td>Medio</td>
              <td className="center">
                <span className="dot dot-yellow" />
              </td>
            </tr>
            <tr>
              <td>0% – 59%</td>
              <td>Bajo</td>
              <td className="center">
                <span className="dot dot-red" />
              </td>
            </tr>
          </tbody>
        </table>
        <p className="note">
          N/A indica que no hubo programación de metas activas para ese sub-producto o área en el
          período correspondiente.
        </p>
      </section>

      {/* ══════════════ 5. CUMPLIMIENTO ══════════════ */}
      {complianceSections.map(({ title, comp, isOverview }) => {
        const chartBars = [
          {
            label: 'Alto',
            value: comp.total > 0 ? ((comp.highP + comp.highNP) / comp.total) * 100 : 0,
            color: '#22c55e',
          },
          {
            label: 'Medio',
            value: comp.total > 0 ? (comp.medP / comp.total) * 100 : 0,
            color: '#eab308',
          },
          {
            label: 'Bajo',
            value: comp.total > 0 ? (comp.lowP / comp.total) * 100 : 0,
            color: '#ef4444',
          },
        ];
        const svgW = 420,
          svgH = 160,
          padL = 40,
          padB = 30,
          padT = 24,
          padR = 10;
        const chartW = svgW - padL - padR;
        const chartH = svgH - padT - padB;
        const barW = Math.floor((chartW / chartBars.length) * 0.5);
        const gap = Math.floor(chartW / chartBars.length);
        const yTicks = [0, 25, 50, 75, 100];

        return (
          <section key={title} className="page-break">
            <h2 className="section-title">5. Análisis del Cumplimiento — {title}</h2>

            <p>
              Durante {periodLabel.toLowerCase()},{' '}
              {isOverview ? 'la institución en general registró' : 'estas áreas registraron'}{' '}
              <strong>{comp.totalP}</strong> metas programadas activas y{' '}
              <strong>{comp.totalNP}</strong> metas adicionales no previstas. Del total de{' '}
              <strong>{comp.total}</strong> metas evaluadas:
            </p>

            <div style={{ marginBottom: '24px' }}>
              <table>
                <thead>
                  <tr>
                    <th>Rango</th>
                    <th>Prog.</th>
                    <th>No prog.</th>
                    <th>Total</th>
                    <th>%</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="row-green">
                    <td>85% – 100% (Alto)</td>
                    <td className="center">{comp.highP}</td>
                    <td className="center">{comp.highNP}</td>
                    <td className="center bold">{comp.highP + comp.highNP}</td>
                    <td className="center bold">
                      {comp.total > 0
                        ? `${(((comp.highP + comp.highNP) / comp.total) * 100).toFixed(1)}%`
                        : 'N/A'}
                    </td>
                  </tr>
                  <tr className="row-yellow">
                    <td>60% – 84% (Medio)</td>
                    <td className="center">{comp.medP}</td>
                    <td className="center">0</td>
                    <td className="center bold">{comp.medP}</td>
                    <td className="center bold">
                      {comp.total > 0 ? `${((comp.medP / comp.total) * 100).toFixed(1)}%` : 'N/A'}
                    </td>
                  </tr>
                  <tr className="row-red">
                    <td>0% – 59% (Bajo)</td>
                    <td className="center">{comp.lowP}</td>
                    <td className="center">0</td>
                    <td className="center bold">{comp.lowP}</td>
                    <td className="center bold">
                      {comp.total > 0 ? `${((comp.lowP / comp.total) * 100).toFixed(1)}%` : 'N/A'}
                    </td>
                  </tr>
                  <tr className="totals-row">
                    <td>
                      <strong>TOTALES</strong>
                    </td>
                    <td className="center">{comp.totalP}</td>
                    <td className="center">{comp.totalNP}</td>
                    <td className="center">{comp.total}</td>
                    <td className="center">{comp.total > 0 ? '100%' : 'N/A'}</td>
                  </tr>
                </tbody>
              </table>

              <div style={{ marginTop: '24px', textAlign: 'center', pageBreakInside: 'avoid' }}>
                <p
                  style={{
                    fontWeight: 'bold',
                    fontSize: '9pt',
                    marginBottom: '12px',
                    textAlign: 'center',
                  }}
                >
                  % Metas por nivel de cumplimiento
                </p>
                {comp.total === 0 ? (
                  <div style={{ color: '#6b7280', fontStyle: 'italic', padding: '20px' }}>
                    Sin datos para el período
                  </div>
                ) : (
                  <svg
                    width={svgW}
                    height={svgH}
                    style={{ overflow: 'visible', display: 'block', margin: '0 auto' }}
                  >
                    {yTicks.map((t) => {
                      const y = padT + chartH - (t / 100) * chartH;
                      return (
                        <g key={t}>
                          <line
                            x1={padL}
                            x2={padL + chartW}
                            y1={y}
                            y2={y}
                            stroke="#e5e7eb"
                            strokeWidth="0.8"
                          />
                          <text x={padL - 4} y={y + 3.5} textAnchor="end" fontSize="8" fill="#6b7280">
                            {t}%
                          </text>
                        </g>
                      );
                    })}

                    {chartBars.map((bar, i) => {
                      const barH = (bar.value / 100) * chartH;
                      const x = padL + i * gap + (gap - barW) / 2;
                      const y = padT + chartH - barH;
                      const labelY = padT + chartH + 14;
                      return (
                        <g key={bar.label}>
                          <rect
                            x={x}
                            y={barH > 0 ? y : padT + chartH}
                            width={barW}
                            height={Math.max(barH, 0)}
                            fill={bar.color}
                            rx="2"
                            style={
                              {
                                WebkitPrintColorAdjust: 'exact',
                                printColorAdjust: 'exact',
                              } as React.CSSProperties
                            }
                          />
                          {bar.value > 0 && (
                            <text
                              x={x + barW / 2}
                              y={y - 4}
                              textAnchor="middle"
                              fontSize="9"
                              fontWeight="600"
                              fill={bar.color}
                            >
                              {bar.value.toFixed(1)}%
                            </text>
                          )}
                          <text
                            x={x + barW / 2}
                            y={labelY}
                            textAnchor="middle"
                            fontSize="9"
                            fill="#374151"
                          >
                            {bar.label}
                          </text>
                        </g>
                      );
                    })}

                    <line
                      x1={padL}
                      x2={padL + chartW}
                      y1={padT + chartH}
                      y2={padT + chartH}
                      stroke="#9ca3af"
                      strokeWidth="1"
                    />
                    <line
                      x1={padL}
                      x2={padL}
                      y1={padT}
                      y2={padT + chartH}
                      stroke="#9ca3af"
                      strokeWidth="1"
                    />
                  </svg>
                )}

                <p
                  style={{
                    fontSize: '8pt',
                    color: '#6b7280',
                    fontStyle: 'italic',
                    marginTop: '16px',
                    textAlign: 'center',
                  }}
                >
                  Fuente: Tabla {title}
                </p>

                {isOverview && (
                  <div
                    style={{
                      marginTop: '24px',
                      background: '#f8fafc',
                      padding: '12px',
                      borderLeft: '3px solid #0D2D50',
                      textAlign: 'left',
                    }}
                  >
                    <p style={{ marginTop: '0', fontSize: '8.5pt', textAlign: 'justify' }}>
                      <strong>Nivel de Cumplimiento Alto (≥ 85%):</strong>{' '}
                      {comp.highP + comp.highNP > 0 ? (
                        <>
                          Las métricas del período cerraron con una sólida concentración de metas
                          ejecutadas satisfactoriamente, representando el{' '}
                          <strong>
                            {comp.total > 0
                              ? (((comp.highP + comp.highNP) / comp.total) * 100).toFixed(1)
                              : '0.0'}
                            %
                          </strong>{' '}
                          del total institucional. Este resultado se fundamenta en el cumplimiento
                          efectivo de proyectos destacados como{' '}
                          {highHighlightProjects.length > 0
                            ? highHighlightProjects.join(', ')
                            : 'diversas iniciativas operativas'}{' '}
                          y otras metas clave pautadas para el ciclo.
                        </>
                      ) : (
                        'No se registraron metas en el rango de cumplimiento alto durante este período.'
                      )}
                    </p>

                    <p style={{ marginTop: '8px', fontSize: '8.5pt', textAlign: 'justify' }}>
                      <strong>Nivel de Cumplimiento Medio (60% – 84%):</strong>{' '}
                      {comp.medP > 0 ? (
                        <>
                          Se observó un avance parcial en el{' '}
                          <strong>
                            {comp.total > 0 ? ((comp.medP / comp.total) * 100).toFixed(1) : '0.0'}%
                          </strong>{' '}
                          de los componentes. Este segmento refleja tareas que, si bien presentan
                          ejecución, requieren seguimiento para alcanzar su cumplimiento total,
                          observándose principalmente en proyectos con desfases ligeros en su
                          cronograma.
                        </>
                      ) : (
                        'Durante el período evaluado, no se identificaron productos con cumplimiento en el rango intermedio (60–84%), indicando un comportamiento polarizado entre metas completadas y aquellas en fase inicial.'
                      )}
                    </p>

                    <p
                      style={{
                        marginTop: '8px',
                        fontSize: '8.5pt',
                        marginBottom: '0',
                        textAlign: 'justify',
                      }}
                    >
                      <strong>Nivel de Cumplimiento Bajo (&lt; 60%):</strong>{' '}
                      {comp.lowP > 0 ? (
                        <>
                          El{' '}
                          <strong>
                            {comp.total > 0 ? ((comp.lowP / comp.total) * 100).toFixed(1) : '0.0'}%
                          </strong>{' '}
                          de las metas evaluadas se situó en el rango de bajo desempeño o sin
                          ejecución. Este volumen corresponde mayoritariamente a actividades con
                          avance técnico limitado frente a lo programado, incidiendo en iniciativas
                          como{' '}
                          {lowHighlightProjects.length > 0
                            ? lowHighlightProjects.join(', ')
                            : 'ciertos rubros operativos'}{' '}
                          y metas ligadas a procesos aún en fase de gestión.
                        </>
                      ) : (
                        'Excelente desempeño institucional: no se registraron metas con bajo cumplimiento durante el período evaluado.'
                      )}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })}

      {/* ══════════════ 6. DESEMPEÑO POR ÁREA ══════════════ */}
      <section className="page-break">
        <h2 className="section-title">6. Desempeño Físico y Presupuestario por Área</h2>
        {[
          { title: '6.1 Áreas Misionales', names: missionAreaNames },
          { title: '6.2 Áreas Transversales', names: transversalAreaNames },
        ].map(({ title, names }) => (
          <div key={title} style={{ marginBottom: '16px' }}>
            <h3>{title}</h3>
            <table>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Área</th>
                  <th>% Ejecución</th>
                  <th>Desempeño</th>
                  <th>Presup. Asignado</th>
                  <th>Monto Aprobado</th>
                </tr>
              </thead>
              <tbody>
                {names.map((name) => {
                  const perf = reportData.areaPerformanceMap[name]?.perf ?? null;
                  const { level, printColor, printBg } = getPerformanceLevel(perf);
                  const budget = budgetCrossRef.byArea[name];
                  return (
                    <tr key={name}>
                      <td style={{ textAlign: 'left' }}>{name}</td>
                      <td className="center">{perf !== null ? `${perf.toFixed(2)}%` : 'N/A'}</td>
                      <td className="center">
                        <span
                          style={{
                            backgroundColor: printBg,
                            color: printColor,
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '8pt',
                            fontWeight: 600,
                          }}
                        >
                          {level}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {budget && budget.assignedBudget > 0
                          ? formatCurrencyDop(budget.assignedBudget)
                          : 'N/A'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {budget && budget.approvedAmount > 0
                          ? formatCurrencyDop(budget.approvedAmount)
                          : 'DOP 0.00'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ))}
        <p className="note">
          N/A indica que no hubo programación de metas activas en el período seleccionado.
        </p>
      </section>

      {/* ══════════════ 7. MATRICES POR ÁREA ══════════════ */}
      <section className="page-break">
        <h2 className="section-title">7. Matrices de Actividades por Área</h2>

        {[
          { title: '7.1 Áreas Misionales', names: missionAreaNames },
          { title: '7.2 Áreas Transversales', names: transversalAreaNames },
        ].map(({ title, names }, idx) => (
          <div key={title} className={idx > 0 ? 'page-break' : ''}>
            <h3>{title}</h3>
            {names.map((areaName) => {
              const areaProjects = reportData.projectRows.filter((p) => p.area === areaName);
              if (areaProjects.length === 0) return null;

              const perfEntry = reportData.areaPerformanceMap[areaName];
              const summaryText = buildAreaSummaryText(areaName, perfEntry, isAnnual);
              const underperformingProjects = reportData.underperformersByArea[areaName] || [];

              return (
                <div key={areaName} className="area-matrix">
                  <h4>{areaName}</h4>
                  <p className="summary-text">{summaryText}</p>
                  <table>
                    <thead>
                      <tr>
                        <th style={{ width: '25%', textAlign: 'left' }}>Producto</th>
                        <th style={{ textAlign: 'left' }}>Sub-producto</th>
                        <th style={{ width: '10%' }}>Ud. Medida</th>
                        <th style={{ width: '8%' }}>Meta Anual</th>
                        {!isAnnual && <th style={{ width: '8%' }}>Prog.</th>}
                        {!isAnnual && <th style={{ width: '8%' }}>Ejec.</th>}
                        <th style={{ width: '10%' }}>% Ejecución</th>
                        <th style={{ width: '12%' }}>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {areaProjects.map((proj) =>
                        proj.subProducts.map((sp, si) => (
                          <tr key={`${proj.id}-${sp.id}`}>
                            {si === 0 && (
                              <td
                                rowSpan={proj.subProducts.length}
                                style={{ verticalAlign: 'top', fontWeight: 500 }}
                              >
                                {proj.name}
                              </td>
                            )}
                            <td>{sp.name || 'N/A'}</td>
                            <td className="center">{sp.unitOfMeasure || 'N/A'}</td>
                            <td className="center">
                              {sp.annualGoal > 0 ? sp.annualGoal : 'N/A'}
                            </td>
                            {!isAnnual && <td className="center">{sp.programmed}</td>}
                            {!isAnnual && <td className="center">{sp.executed}</td>}
                            <td className="center bold">
                              {isAnnual
                                ? sp.annualGoal > 0
                                  ? `${sp.progress.toFixed(1)}%`
                                  : 'N/A'
                                : sp.pct !== null
                                  ? `${sp.pct.toFixed(1)}%`
                                  : 'N/A'}
                            </td>
                            <td className="center">
                              <span
                                style={{
                                  display: 'inline-block',
                                  padding: '1px 6px',
                                  borderRadius: '3px',
                                  fontSize: '7pt',
                                  fontWeight: 600,
                                  backgroundColor: statusStyle(sp.status).bg,
                                  color: statusStyle(sp.status).color,
                                }}
                              >
                                {sp.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>

                  {underperformingProjects.length > 0 && (
                    <div className="justification-block">
                      <h5 className="justification-title">
                        Justificación de Metas con Baja Ejecución (&lt; 79%)
                      </h5>
                      {underperformingProjects.map(
                        ({ projName, spName, pct, key, projectId, subProductId }) => {
                          const val = resolveJustificationText(
                            justifications,
                            tab,
                            projectId,
                            subProductId
                          );
                          return (
                            <div key={key} className="justification-item">
                              <div
                                className="justification-header"
                                style={{
                                  marginBottom: '4px',
                                  fontSize: '8pt',
                                  color: '#1e293b',
                                  display: 'flex',
                                  gap: '4px',
                                }}
                              >
                                <span>•</span>
                                <span>
                                  El subproducto <strong>{spName}</strong>, del producto{' '}
                                  <strong>{projName}</strong>, tuvo una ejecución de{' '}
                                  <strong>{pct.toFixed(1)}%</strong> debido a:
                                </span>
                              </div>
                              <textarea
                                className="justification-input"
                                placeholder="Escriba la justificación para este proyecto..."
                                value={val}
                                onChange={(e) => updateJustification(key, e.target.value)}
                                rows={3}
                              />
                              {val && <p className="justification-print-text">{val}</p>}
                            </div>
                          );
                        }
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </section>

      {/* ══════════════ FIRMAS ══════════════ */}
      <div className="signatures" style={{ paddingTop: '60px', paddingBottom: '40px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '9pt',
            pageBreakInside: 'avoid',
          }}
        >
          <div style={{ width: '45%' }}>
            <div style={{ borderTop: '1px solid #000', marginBottom: '8px' }} />
            <input
              type="text"
              placeholder="[Escriba el nombre del Encargado(a)]"
              className="signature-input"
            />
            <p style={{ margin: '0', textAlign: 'left' }}>Encargado (a)</p>
            <p style={{ margin: '0', textAlign: 'left' }}>Departamento de Formulación, Monitoreo</p>
            <p style={{ margin: '0', textAlign: 'left' }}>y Evaluación de Planes, Programas y</p>
            <p style={{ margin: '0', textAlign: 'left' }}>Proyectos</p>
          </div>
          <div style={{ width: '45%' }}>
            <div style={{ borderTop: '1px solid #000', marginBottom: '8px' }} />
            <input
              type="text"
              placeholder="[Escriba el nombre del Director(a)]"
              className="signature-input"
            />
            <p style={{ margin: '0', textAlign: 'left' }}>Director (a)</p>
            <p style={{ margin: '0', textAlign: 'left' }}>Dirección de Planificación y Desarrollo</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PoaPrint2026() {
  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        @page {
          size: letter portrait;
          margin: 2.2cm 1.8cm 2.2cm 1.8cm;

          @top-left {
            content: 'Dirección de Planificación y Desarrollo';
            font-size: 7pt;
            font-family: 'Inter', Arial, sans-serif;
            color: #999;
          }
          @top-right {
            content: 'Informe de Seguimiento POA 2026';
            font-size: 7pt;
            font-family: 'Inter', Arial, sans-serif;
            color: #999;
          }

          @bottom-left {
            content: 'Ministerio de Cultura';
            font-size: 7pt;
            font-family: 'Inter', Arial, sans-serif;
            color: #999;
          }
          @bottom-center {
            content: '— Página ' counter(page) ' —';
            font-size: 8pt;
            font-family: 'Inter', Arial, sans-serif;
            color: #666;
          }
          @bottom-right {
            content: 'POA 2026';
            font-size: 7pt;
            font-family: 'Inter', Arial, sans-serif;
            color: #999;
          }
        }

        @page :first {
          counter-reset: page 0;
          margin: 1.5cm 1.8cm;
          @top-left { content: none; }
          @top-right { content: none; }
          @bottom-left { content: none; }
          @bottom-center { content: none; }
          @bottom-right { content: none; }
        }

        @page toc-page {
          counter-reset: page 0;
          @top-left { content: none; }
          @top-right { content: none; }
          @bottom-left { content: none; }
          @bottom-center { content: none; }
          @bottom-right { content: none; }
        }

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          color-adjust: exact;
        }

        html,
        body {
          background: white !important;
        }

        body {
          font-family: 'Inter', Arial, sans-serif;
          font-size: 9pt;
          color: #111;
          line-height: 1.5;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        .print-report {
          max-width: 800px;
          margin: 0 auto;
          padding: 20px 40px;
          background: white;
        }

        .toolbar {
          position: sticky;
          top: 0;
          z-index: 50;
          background: #0d2d50;
          color: white;
          border-bottom: 1px solid #e2e8f0;
          padding: 12px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          font-size: 10pt;
          font-weight: 500;
          max-width: 100%;
        }
        .toolbar-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .toolbar-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: white;
          text-decoration: none;
          border: 1px solid rgba(255, 255, 255, 0.35);
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 9pt;
          font-weight: 600;
        }
        .toolbar-back:hover {
          background: rgba(255, 255, 255, 0.12);
        }
        .toolbar button {
          background: white;
          color: #0d2d50;
          border: none;
          padding: 8px 18px;
          border-radius: 6px;
          font-weight: 700;
          font-size: 9.5pt;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
        }
        .toolbar button:hover {
          opacity: 0.85;
        }

        .cover {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          justify-content: center;
          min-height: 800px;
          text-align: center !important;
          page-break-after: always;
        }
        .cover * {
          text-align: center !important;
        }
        .cover-logo {
          width: 180px;
          height: auto;
          margin: 0 auto 60px;
        }
        .cover h1 {
          font-size: 20pt;
          color: #0d2d50;
          margin-bottom: 10px;
        }
        .cover-divider {
          width: 80px;
          height: 3px;
          background: #0d2d50;
          margin: 0 auto 20px;
        }
        .cover-period {
          font-size: 13pt;
          color: #374151;
          margin-bottom: 4px;
        }
        .cover-footer {
          margin-top: auto;
          padding-top: 80px;
          font-size: 9pt;
          line-height: 1.8;
          text-align: center !important;
          align-self: stretch;
        }
        .cover-date {
          margin-top: 16px;
          color: #6b7280;
        }

        .section-title {
          font-size: 12pt;
          font-weight: 700;
          color: #0d2d50;
          border-bottom: 2px solid #0d2d50;
          padding-bottom: 4px;
          margin: 16px 0 10px;
          page-break-after: avoid;
        }
        h3 {
          font-size: 10pt;
          font-weight: 600;
          color: #0d2d50;
          margin: 12px 0 6px;
          page-break-after: avoid;
        }
        h4 {
          font-size: 9.5pt;
          font-weight: 600;
          color: #0d2d50;
          margin: 8px 0 4px;
          page-break-after: avoid;
        }
        p {
          margin-bottom: 8px;
          text-align: justify;
        }
        ul {
          padding-left: 1.4em;
          margin-bottom: 8px;
        }
        li {
          margin-bottom: 4px;
        }

        .toc {
          list-style: none;
          padding: 0;
        }
        .toc li {
          display: flex;
          align-items: baseline;
          padding: 6px 0;
          font-size: 10pt;
        }
        .toc-title {
          white-space: nowrap;
        }
        .toc-dots {
          flex: 1;
          border-bottom: 1px dotted #9ca3af;
          margin: 0 8px;
          min-width: 20px;
          position: relative;
          top: -3px;
        }
        .toc-page {
          white-space: nowrap;
          font-weight: 600;
          color: #0d2d50;
          min-width: 16px;
          width: 32px;
          text-align: right;
          border: none;
          background: transparent;
          font-family: inherit;
          font-size: inherit;
        }

        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
          margin-bottom: 14px;
        }
        .kpi-card {
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          padding: 10px;
          text-align: center;
          background: white;
        }
        .kpi-value {
          font-size: 16pt;
          font-weight: 700;
          color: #0d2d50;
        }
        .kpi-label {
          font-size: 7pt;
          color: #6b7280;
          margin-top: 2px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 12px;
          font-size: 8pt;
          background: white;
        }
        th {
          background: #0d2d50 !important;
          color: white !important;
          padding: 6px;
          text-align: center;
          font-weight: 600;
        }
        td {
          padding: 5px 6px;
          border: 1px solid #d1d5db;
          vertical-align: middle;
          background: white;
        }
        tr:nth-child(even) td {
          background: #f9fafb;
        }
        .center {
          text-align: center;
        }
        .bold {
          font-weight: 600;
        }
        .totals-row {
          background: #f1f5f9;
        }
        .totals-row td {
          font-weight: 600;
        }
        caption {
          font-size: 9pt;
          font-weight: 600;
          margin-bottom: 4px;
          text-align: center;
        }

        .methodology-table {
          max-width: 400px;
          margin: 12px auto;
        }

        .dot {
          display: inline-block;
          width: 16px;
          height: 12px;
          border-radius: 3px;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .dot-green {
          background: #16a34a !important;
        }
        .dot-yellow {
          background: #ca8a04 !important;
        }
        .dot-red {
          background: #dc2626 !important;
        }

        .row-green,
        .row-green td {
          background-color: #d1fae5 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .row-yellow,
        .row-yellow td {
          background-color: #fef3c7 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .row-red,
        .row-red td {
          background-color: #fee2e2 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }

        .note {
          font-size: 7.5pt;
          color: #6b7280;
          font-style: italic;
          text-align: center;
        }

        .area-matrix {
          margin-bottom: 16px;
        }
        .summary-text {
          font-size: 9.5pt;
          line-height: 1.5;
          color: #1e293b;
          background: #f8fafc;
          border-left: 3px solid #0d2d50;
          padding: 8px 12px;
          margin-bottom: 12px;
          text-align: justify;
        }

        .justification-block {
          margin-top: 12px;
          padding: 10px 12px;
          border: 1px dashed #cbd5e1;
          border-radius: 6px;
          background: #fefce8;
        }
        .justification-title {
          font-size: 9pt;
          font-weight: 700;
          color: #991b1b;
          margin-bottom: 8px;
          padding-bottom: 4px;
          border-bottom: 1px solid #fecaca;
        }
        .justification-item {
          margin-bottom: 10px;
        }
        .justification-item:last-child {
          margin-bottom: 0;
        }
        .justification-input {
          width: 100%;
          font-family: 'Inter', Arial, sans-serif;
          font-size: 8pt;
          line-height: 1.5;
          padding: 6px 8px;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          resize: vertical;
          min-height: 50px;
          background: white;
          color: #1e293b;
        }
        .justification-input:focus {
          outline: 2px solid #3b82f6;
          outline-offset: 1px;
          border-color: #3b82f6;
        }
        .justification-input::placeholder {
          color: #9ca3af;
          font-style: italic;
        }
        .justification-print-text {
          display: none;
        }

        .signature-input {
          border: none;
          border-bottom: 0px solid transparent;
          font-family: inherit;
          font-size: 9pt;
          width: 100%;
          outline: none;
          font-weight: bold;
          margin-bottom: 2px;
          background: transparent;
        }
        .signature-input::placeholder {
          font-weight: normal;
          font-style: italic;
          color: #9ca3af;
        }

        .page-break {
          page-break-before: always;
        }

        @media print {
          html,
          body {
            background: white !important;
          }
          .no-print {
            display: none !important;
          }
          .print-report {
            max-width: none;
            padding: 0;
            background: white;
          }
          .toolbar {
            display: none !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
          tr,
          td,
          th {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .kpi-card {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            background: white !important;
            break-inside: avoid;
          }
          span[style*='background'] {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          svg,
          svg *,
          .recharts-wrapper,
          .recharts-surface {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            overflow: visible !important;
          }
          svg rect,
          svg path,
          svg circle,
          svg line,
          svg polygon {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .justification-input {
            display: none !important;
          }
          .justification-print-text {
            display: block !important;
            font-size: 8pt;
            line-height: 1.5;
            color: #1e293b;
            white-space: pre-wrap;
            margin: 0;
          }
          .justification-block {
            border: 1px solid #e2e8f0;
            background: #fefce8 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }

        @media screen {
          body {
            background: #cbd5e1;
          }
          .print-report {
            background: white;
            box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
            border-radius: 0;
            margin: 0 auto;
          }
          .cover {
            min-height: 100vh;
          }
          .page-break {
            border-top: 3px solid #cbd5e1;
            margin-top: 40px;
            padding-top: 30px;
          }
        }
      `}</style>
      <Suspense
        fallback={
          <div className="p-10">
            <Skeleton className="h-20 w-full" />
          </div>
        }
      >
        <PrintContent />
      </Suspense>
    </>
  );
}
