
'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { getPoaMonitoringData, getProjects, getAreas } from '@/lib/data';
import type { Project, SubProduct, PoaMonitoringData, AreaDetails, QuarterlyData } from '@/lib/types';
import { q1Data, q2Data } from '@/lib/poa-data';
import { Skeleton } from '@/components/ui/skeleton';

type Quarter = '1' | '2' | '3' | '4';
const YEAR = 2026;

const MISSION_AREAS = [
  'Viceministerio de Creatividad y Formación Artística',
  'Viceministerio de Desarrollo e Investigación Cultural',
  'Viceministerio de Identidad Cultural y Ciudadanía',
  'Viceministerio de Industrias Culturales',
  'Viceministerio de Patrimonio Cultural',
  'Viceministerio para la Descentralización y Coordinación Territorial',
  'Comisión Nacional Dominicana para la UNESCO',
  'Dirección de Cultura Dominicana en el Exterior',
];

const QUARTER_LABELS: Record<Quarter, string> = {
  '1': 'Primer Trimestre (Enero – Marzo)',
  '2': 'Segundo Trimestre (Abril – Junio)',
  '3': 'Tercer Trimestre (Julio – Septiembre)',
  '4': 'Cuarto Trimestre (Octubre – Diciembre)',
};

function sanitizeValue(v: any): number {
  if (typeof v === 'number') return v;
  if (v === 'N/A' || v === null || v === undefined) return 0;
  const num = parseFloat(v);
  return isNaN(num) ? 0 : num;
}

function getArticle(areaName: string) {
  if (areaName.startsWith("Dirección") || areaName.startsWith("Comisión") || areaName.startsWith("Oficina") || areaName.startsWith("Gobernación")) return "La";
  if (areaName.startsWith("Viceministerio")) return "El";
  return "";
}

function performanceLevel(pct: number | null) {
  if (pct === null) return { level: 'N/A', color: '#64748b', bg: '#f1f5f9' };
  if (pct >= 85) return { level: 'Alto', color: '#065f46', bg: '#d1fae5' };
  if (pct >= 60) return { level: 'Medio', color: '#92400e', bg: '#fef3c7' };
  return { level: 'Bajo', color: '#991b1b', bg: '#fee2e2' };
}

// ─── Print content component (uses searchParams) ──────────────────────────
function PrintContent() {
  const searchParams = useSearchParams();
  const quarterParam = searchParams.get('quarter') || '1';
  const [projects, setProjects] = useState<Project[]>([]);
  const [areas, setAreas] = useState<AreaDetails[]>([]);
  const [monitoringData, setMonitoringData] = useState<Record<string, PoaMonitoringData['quarters']>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [justifications, setJustifications] = useState<Record<string, string>>({});

  useEffect(() => {
    const saved = localStorage.getItem('justifications_2026');
    if (saved) {
      try { setJustifications(JSON.parse(saved)); } catch (e) { }
    }
  }, []);

  const updateJustification = (key: string, text: string) => {
    setJustifications(prev => {
      const next = { ...prev, [key]: text };
      localStorage.setItem('justifications_2026', JSON.stringify(next));
      return next;
    });
  };

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      const [allProjects, monitoring, fetchedAreas] = await Promise.all([
        getProjects(),
        getPoaMonitoringData(YEAR),
        getAreas(),
      ]);
      const yearProjects = allProjects.filter(p => p.year === YEAR);
      setProjects(yearProjects);
      setAreas(fetchedAreas);

      const monMap = new Map(monitoring.map(d => [`${d.projectId}-${d.subProductId}-${d.year}`, d.quarters]));
      const md: Record<string, PoaMonitoringData['quarters']> = {};
      yearProjects.forEach(project => {
        const sps = project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
        sps.forEach(sp => {
          const key = `${project.id}-${sp.id}`;
          const fullKey = `${key}-${YEAR}`;
          if (monMap.has(fullKey)) {
            const raw = monMap.get(fullKey)!;
            const clean: Record<string, QuarterlyData> = {};
            (['1', '2', '3', '4'] as Quarter[]).forEach(q => {
              clean[q] = {
                programmed: sanitizeValue(raw[q]?.programmed),
                executed: sanitizeValue(raw[q]?.executed),
                status: raw[q]?.status || 'Sin Ejecución',
                observation: raw[q]?.observation || '',
              };
            });
            md[key] = clean as PoaMonitoringData['quarters'];
          } else {
            const q1 = q1Data[`${project.name}/${sp.name}`] || {};
            const q2 = q2Data[`${project.name}/${sp.name}`] || {};
            md[key] = {
              '1': { status: 'Sin Ejecución' as const, ...q1, programmed: sanitizeValue(q1.programmed), executed: sanitizeValue(q1.executed) },
              '2': { status: 'Sin Ejecución' as const, ...q2, programmed: sanitizeValue(q2.programmed), executed: sanitizeValue(q2.executed) },
              '3': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const },
              '4': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const },
            };
          }
        });
      });
      setMonitoringData(md);
      setIsLoading(false);
    }
    fetchData();
  }, []);

  // ── Derived Data ──────────────────────────────────────────────────────────
  const isAnnual = quarterParam === 'general';
  const quarter = isAnnual ? 'annual' : quarterParam as Quarter;
  const periodLabel = isAnnual ? `Año ${YEAR}` : QUARTER_LABELS[quarterParam as Quarter];

  const transversalAreaNames = useMemo(() =>
    Array.from(new Set(areas.filter(a => !MISSION_AREAS.includes(a.name)).map(a => a.name))),
    [areas]
  );

  // ── Project progress (annual) ────────────────────────────────────────────
  const projectProgress = useMemo(() => {
    return projects.map(project => {
      const sps = project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
      const spProgress = sps.map(sp => {
        const data = monitoringData[`${project.id}-${sp.id}`];
        const totalExecuted = ['1', '2', '3', '4'].reduce((s, q) => s + (data?.[q as Quarter]?.executed || 0), 0);
        const annualGoal = sp.annualGoal || 0;
        let progress = 0;
        if (annualGoal > 0) progress = Math.min((totalExecuted / annualGoal) * 100, 100);
        else if (totalExecuted > 0) progress = 100;
        let status: QuarterlyData['status'] = 'Sin Ejecución';
        if (data) {
          for (const q of ['4', '3', '2', '1']) {
            const s = data[q as Quarter]?.status;
            if (s && s !== 'Sin Ejecución') { status = s; break; }
          }
        }
        return { id: sp.id, name: sp.name, unitOfMeasure: sp.unitOfMeasure, annualGoal, progress, status };
      });
      const active = spProgress.filter(sp => sp.annualGoal > 0 && sp.status !== 'Cancelado' && sp.status !== 'Pospuesto');
      const avg = Math.min(active.length > 0 ? active.reduce((s, sp) => s + sp.progress, 0) / active.length : 0, 100);
      let status: QuarterlyData['status'] = 'Sin Ejecución';
      if (avg >= 100) status = 'Completado';
      else if (avg > 0) status = active.some(sp => sp.status === 'Retrasado') ? 'Retrasado' : 'En Ejecución';
      else if (active.some(sp => sp.status === 'Planificado')) status = 'Planificado';
      return { ...project, progress: avg, status, spProgress };
    });
  }, [projects, monitoringData]);

  // ── Quarter progress ─────────────────────────────────────────────────────
  const quarterProgress = useMemo(() => {
    if (!['1', '2', '3', '4'].includes(quarterParam)) return [];
    return projects.map(project => {
      const sps = project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
      const spData = sps.map(sp => {
        const d = monitoringData[`${project.id}-${sp.id}`]?.[quarterParam as Quarter];
        const prog = d?.programmed ?? 0;
        const exec = d?.executed ?? 0;
        const pct = prog > 0 ? Math.min((exec / prog) * 100, 100) : null;
        return { id: sp.id, name: sp.name, unitOfMeasure: sp.unitOfMeasure, annualGoal: sp.annualGoal || 0, programmed: prog, executed: exec, pct, status: d?.status ?? 'Sin Ejecución' };
      });
      // Align with poa-monitoring: filter active, compute average pct per project
      const activeSp = spData.filter(sp => sp.status !== 'Cancelado' && sp.status !== 'Pospuesto');
      const relevantSp = activeSp.filter(sp => sp.programmed > 0);
      const totalPct = relevantSp.reduce((s, sp) => s + (sp.pct || 0), 0);
      const pct = relevantSp.length > 0 ? Math.min(totalPct / relevantSp.length, 100) : null;

      // Project status derived for printing
      let status: string = 'Sin Ejecución';
      if (pct !== null && pct >= 100) status = 'Completado';
      else if (pct !== null && pct > 0) status = activeSp.some(sp => sp.status === 'Retrasado') ? 'Retrasado' : 'En Ejecución';
      else if (activeSp.some(sp => sp.status === 'Planificado')) status = 'Planificado';

      if (spData.length > 0 && activeSp.length === 0) {
        if (spData.every(sp => sp.status === 'Cancelado')) status = 'Cancelado';
        else status = 'Pospuesto';
      }

      const totalP = spData.reduce((s, sp) => s + sp.programmed, 0);
      const totalE = spData.reduce((s, sp) => s + sp.executed, 0);

      return { ...project, pct, programmed: totalP, executed: totalE, spData, status };
    });
  }, [projects, monitoringData, quarterParam]);

  // ── Compliance calculation ───────────────────────────────────────────────
  function calcCompliance(areaNames: string[]) {
    const filteredProjects = projects.filter(p => areaNames.includes(p.area));
    const allItems: { programmed: number; executed: number }[] = [];
    filteredProjects.forEach(p => {
      const sps = p.subProducts?.length ? p.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
      sps.forEach(sp => {
        const data = monitoringData[`${p.id}-${sp.id}`];
        if (!data) return;
        if (quarter === 'annual') {
          const tp = ['1', '2', '3', '4'].reduce((s, q) => s + (data[q as Quarter]?.programmed || 0), 0);
          const te = ['1', '2', '3', '4'].reduce((s, q) => s + (data[q as Quarter]?.executed || 0), 0);
          if (tp > 0 || te > 0) allItems.push({ programmed: tp, executed: te });
        } else {
          const d = data[quarter as Quarter];
          if (d && (d.programmed > 0 || d.executed > 0)) allItems.push({ programmed: d.programmed, executed: d.executed });
        }
      });
    });
    let highP = 0, medP = 0, lowP = 0, highNP = 0;
    allItems.forEach(({ programmed, executed }) => {
      const pct = programmed > 0 ? Math.min((executed / programmed) * 100, 100) : executed > 0 ? 100 : 0;
      if (programmed > 0) {
        if (pct >= 85) highP++; else if (pct >= 60) medP++; else lowP++;
      } else if (executed > 0) highNP++;
    });
    const totalP = allItems.filter(i => i.programmed > 0).length;
    const totalNP = allItems.filter(i => i.programmed === 0 && i.executed > 0).length;
    return { highP, medP, lowP, highNP, totalP, totalNP, total: totalP + totalNP };
  }

  // ── Area performance ─────────────────────────────────────────────────────
  function areaPerformance(areaName: string): number | null {
    if (quarter === 'annual') {
      const areaProj = projectProgress.filter(p => p.area === areaName);
      if (areaProj.length === 0) return null;
      const active = areaProj.filter(p => p.progress > 0 || p.spProgress.some(sp => sp.annualGoal > 0));
      if (active.length === 0) return null;
      return Math.min(active.reduce((s, p) => s + p.progress, 0) / active.length, 100);
    } else {
      const areaProj = quarterProgress.filter(p => p.area === areaName);
      if (areaProj.length === 0) return null;
      const valid = areaProj.filter(p => p.pct !== null);
      if (valid.length === 0) return areaProj.some(p => p.executed > 0) ? 100 : null;
      return Math.min(valid.reduce((s, p) => s + (p.pct ?? 0), 0) / valid.length, 100);
    }
  }

  // ── Summary KPIs ─────────────────────────────────────────────────────────
  const summaryKpis = useMemo(() => {
    let completed = 0, inProgress = 0, planned = 0, noProgress = 0;
    let quarterlyExecution = 0;

    if (isAnnual) {
      completed = projectProgress.filter(p => p.status === 'Completado').length;
      inProgress = projectProgress.filter(p => p.status === 'En Ejecución' || p.status === 'Retrasado').length;
      planned = projectProgress.filter(p => p.status === 'Planificado').length;
      noProgress = projectProgress.filter(p => p.status === 'Sin Ejecución').length;

      const activeProjects = projectProgress.filter(p => (p.status as string) !== 'Cancelado' && (p.status as string) !== 'Pospuesto');
      const totalSum = activeProjects.reduce((s, p) => s + p.progress, 0);
      quarterlyExecution = activeProjects.length > 0 ? Math.min(totalSum / activeProjects.length, 100) : 0;
    } else {
      const relevantProjects = quarterProgress.filter(p =>
        p.spData.some((sp: any) => sp.programmed > 0 || sp.executed > 0)
      );

      const activeProjects = relevantProjects.filter(p => (p.status as string) !== 'Cancelado' && (p.status as string) !== 'Pospuesto');

      completed = activeProjects.filter(p => p.status === 'Completado').length;
      inProgress = activeProjects.filter(p => p.status === 'En Ejecución' || p.status === 'Retrasado').length;
      planned = activeProjects.filter(p => p.status === 'Planificado').length;
      noProgress = activeProjects.filter(p => p.status === 'Sin Ejecución').length;

      const totalSum = activeProjects.reduce((s, p) => s + (p.pct || 0), 0);
      quarterlyExecution = activeProjects.length > 0 ? Math.min(totalSum / activeProjects.length, 100) : 0;
    }

    return { completed, inProgress, planned, noProgress, quarterlyExecution, total: projectProgress.length };
  }, [projectProgress, quarterProgress, isAnnual]);

  // ── Top 10 Subproducts (>80%) ────────────────────────────────────────────
  const topProducts = useMemo(() => {
    let allSp: { projName: string; spName: string; pct: number }[] = [];
    if (isAnnual) {
      projectProgress.forEach(p => {
        p.spProgress.forEach((sp: any) => {
          if (sp.annualGoal > 0 && sp.progress > 80 && sp.status !== 'Cancelado' && sp.status !== 'Pospuesto') {
            allSp.push({ projName: p.name, spName: sp.name || 'N/A', pct: sp.progress });
          }
        });
      });
    } else {
      quarterProgress.forEach(p => {
        p.spData.forEach((sp: any) => {
          if (sp.programmed > 0 && sp.pct !== null && sp.pct > 80 && sp.status !== 'Cancelado' && sp.status !== 'Pospuesto') {
            allSp.push({ projName: p.name, spName: sp.name || 'N/A', pct: sp.pct });
          }
        });
      });
    }
    return allSp.sort((a, b) => b.pct - a.pct).slice(0, 10);
  }, [projectProgress, quarterProgress, isAnnual]);

  // Auto-print once loaded
  useEffect(() => {
    if (!isLoading && projects.length > 0) {
      const timer = setTimeout(() => window.print(), 1200);
      return () => clearTimeout(timer);
    }
  }, [isLoading, projects]);

  if (isLoading) return (
    <div className="p-10 max-w-4xl mx-auto space-y-4">
      <Skeleton className="h-10 w-80 mx-auto" />
      <Skeleton className="h-6 w-60 mx-auto" />
      <Skeleton className="h-96 w-full" />
    </div>
  );

  const missionCompliance = calcCompliance(MISSION_AREAS);
  const transversalCompliance = calcCompliance(transversalAreaNames);
  const generationDate = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

  const getQuarterMonthRange = (q: string) => {
    switch (q) {
      case '1': return 'enero – marzo';
      case '2': return 'abril – junio';
      case '3': return 'julio – septiembre';
      case '4': return 'octubre – diciembre';
      default: return '';
    }
  };

  // ─── Status color for print ───────────────────────────────────────────
  const statusStyle = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      Completado: { bg: '#d1fae5', color: '#065f46' },
      'En Ejecución': { bg: '#dbeafe', color: '#1e40af' },
      Retrasado: { bg: '#fef3c7', color: '#92400e' },
      Planificado: { bg: '#f3f4f6', color: '#374151' },
      'Sin Ejecución': { bg: '#fee2e2', color: '#991b1b' },
      Cancelado: { bg: '#e5e7eb', color: '#6b7280' },
      Pospuesto: { bg: '#ede9fe', color: '#5b21b6' },
    };
    return map[status] || { bg: '#f3f4f6', color: '#374151' };
  };

  return (
    <div className="print-report">
      {/* ── Toolbar (hidden during print) ── */}
      <div className="no-print toolbar">
        <span>Vista Previa de Impresión — Informe POA {YEAR}</span>
        <button onClick={() => window.print()}>
          📄 Generar PDF / Imprimir
        </button>
      </div>

      {/* ══════════════ PORTADA ══════════════ */}
      <section className="cover">
        <img src="/logoimpre/Imagen1.png" alt="Logo Ministerio de Cultura" className="cover-logo" />
        <h1>Informe de Seguimiento del</h1>
        <h1>Plan Operativo Anual (POA) {YEAR}</h1>
        <div className="cover-divider" />
        <p className="cover-period">
          {isAnnual ? 'Reporte de Gestión Anual' : `${QUARTER_LABELS[quarterParam as Quarter]}`}
        </p>
        <div className="cover-footer">
          <p><strong>Elaborado por:</strong></p>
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
            { title: '6. Desempeño por Área', page: '8' },
            { title: '7. Matrices de Actividades por Área', page: '9' },
            { title: '\u00A0\u00A0\u00A0 7.1 Áreas Misionales', page: '9' },
            { title: '\u00A0\u00A0\u00A0 7.2 Áreas Transversales', page: '30' },
          ].map(({ title, page }, i) => (
            <li key={i}>
              <span className="toc-title">{title}</span>
              <span className="toc-dots" />
              <input
                type="text"
                defaultValue={page}
                className="toc-page"
              />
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
          El presente informe evalúa la ejecución del Plan Operativo Anual (POA) {YEAR} del Ministerio de
          Cultura (MINC) durante <strong>{periodLabel?.toLowerCase()}</strong>. Las áreas misionales y
          transversales registraron un total de <strong>{missionCompliance.totalP + transversalCompliance.totalP}</strong> metas
          programadas, con <strong>{missionCompliance.totalNP + transversalCompliance.totalNP}</strong> metas adicionales
          ejecutadas sin programación previa.
        </p>
        <p>
          Del total de <strong>{summaryKpis.total}</strong> proyectos institucionales en el POA, <strong>{summaryKpis.completed}</strong> han
          alcanzado su cumplimiento y <strong>{summaryKpis.inProgress}</strong> se encuentran en proceso de ejecución.
          La ejecución general del período es de <strong>{summaryKpis.quarterlyExecution.toFixed(2)}%</strong>.
        </p>

        {topProducts.length > 0 && (
          <div style={{ marginTop: '16px', fontSize: '9pt' }}>
            <p style={{ fontWeight: 'bold', marginBottom: '12px' }}>A continuación se presenta la lista de productos con ejecución alta durante {periodLabel?.toLowerCase()}:</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {topProducts.map((p, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ 
                    width: '24px', 
                    height: '24px', 
                    borderRadius: '50%', 
                    backgroundColor: '#0D2D50', 
                    color: 'white', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontSize: '9pt', 
                    fontWeight: 'bold',
                    flexShrink: 0,
                    WebkitPrintColorAdjust: 'exact',
                    printColorAdjust: 'exact'
                  }}>
                    {i + 1}
                  </div>
                  <div style={{ lineHeight: '1.2' }}>
                    <strong>{p.projName}</strong> / {p.spName}
                  </div>
                </div>
              ))}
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
          públicas, de manera eficiente, participativa, inclusiva y diversa, salvaguardando el patrimonio
          cultural, las manifestaciones creativas y los derechos culturales.
        </p>
        <h3>Visión</h3>
        <p>
          Ser una institución cohesionada, fortalecida, moderna y eficaz que responda a los desafíos
          del desarrollo cultural sostenible a través de la participación de todos los sectores con
          iniciativas innovadoras y creativas.
        </p>
        <h3>Valores</h3>
        <p>
          <br /> • Transparencia
          <br /> • Compromiso
          <br /> • Respeto
          <br /> • Ética
          <br /> • Calidad en el servicio
          <br /> • Resiliencia
          <br /> • Innovación
        </p>
      </section>

      {/* ══════════════ 3. EJES ESTRATÉGICOS ══════════════ */}
      <section className="page-break">
        <h2 className="section-title">3. Ejes Estratégicos</h2>
        <table style={{ width: '100%', marginBottom: '20px', fontSize: '9pt', pageBreakInside: 'auto', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ width: '40%', textAlign: 'left', backgroundColor: '#f1f5f9', color: '#0D2D50', padding: '8px', border: '1px solid #d1d5db' }}>Ejes Estratégicos</th>
              <th style={{ width: '60%', textAlign: 'left', backgroundColor: '#f1f5f9', color: '#0D2D50', padding: '8px', border: '1px solid #d1d5db' }}>Objetivos Estratégicos</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ verticalAlign: 'top', padding: '8px', border: '1px solid #d1d5db' }}>
                <strong>1. Optimización de la Gestión Operativa y Administrativa en el Ministerio de Cultura y sus dependencias</strong>
              </td>
              <td style={{ verticalAlign: 'top', padding: '8px', border: '1px solid #d1d5db' }}>
                <div style={{ marginBottom: '4px' }}>1.1 Asegurar una asignación presupuestaria adecuada para proyectos y procesos culturales estratégicos.</div>
                <div style={{ marginBottom: '4px' }}>1.2 Diseñar e implementar un sistema de gestión eficiente para agilizar procesos internos en las instituciones.</div>
                <div>1.3 Centralizar las estadísticas institucionales a través de plataformas tecnológicas modernas y accesibles.</div>
              </td>
            </tr>
            <tr style={{ backgroundColor: '#f9fafb' }}>
              <td style={{ verticalAlign: 'top', padding: '8px', border: '1px solid #d1d5db' }}>
                <strong>2. Promoción y Valoración de la Cultura Nacional</strong>
              </td>
              <td style={{ verticalAlign: 'top', padding: '8px', border: '1px solid #d1d5db' }}>
                <div style={{ marginBottom: '4px' }}>2.1 Fomentar la integración del arte, el patrimonio y las manifestaciones culturales en las políticas y programas educativos, turísticos y de desarrollo social.</div>
                <div style={{ marginBottom: '4px' }}>2.2 Crear estrategias para asegurar el acceso equitativo a actividades, espacios y eventos culturales en todo el país y a nivel internacional.</div>
                <div>2.3 Promover y fomentar el consumo de bienes y servicios culturales nacionales frente a la globalización mediante incentivos a la creación artística dominicana.</div>
              </td>
            </tr>
            <tr>
              <td style={{ verticalAlign: 'top', padding: '8px', border: '1px solid #d1d5db' }}>
                <strong>3. Profesionalización y Desarrollo de las Industrias Culturales</strong>
              </td>
              <td style={{ verticalAlign: 'top', padding: '8px', border: '1px solid #d1d5db' }}>
                <div style={{ marginBottom: '4px' }}>3.1 Establecer programas de promoción y diversificación de la oferta cultural a través de formación y capacitación continua para el acceso a nuevos mercados y públicos.</div>
                <div style={{ marginBottom: '4px' }}>3.2 Diseñar programas de incentivo y acceso a financiamiento que apoyen el desarrollo de las industrias creativas y culturales.</div>
                <div>3.3 Implementar mecanismos de protección laboral y económica para los artistas dominicanos.</div>
              </td>
            </tr>
            <tr style={{ backgroundColor: '#f9fafb' }}>
              <td style={{ verticalAlign: 'top', padding: '8px', border: '1px solid #d1d5db' }}>
                <strong>4. Generación de Conocimiento y Fortalecimiento del Análisis Cultural</strong>
              </td>
              <td style={{ verticalAlign: 'top', padding: '8px', border: '1px solid #d1d5db' }}>
                <div style={{ marginBottom: '4px' }}>4.1 Crear un sistema nacional de estadísticas culturales que centralice la información del sector.</div>
                <div style={{ marginBottom: '4px' }}>4.2 Fortalecer capacidades en metodologías de investigación cultural mediante alianzas con universidades y centros académicos.</div>
                <div>4.3 Regular y promover acuerdos de co-propiedad en investigaciones del sector cultural realizadas por universidades y centros privados.</div>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* ══════════════ 4. METODOLOGÍA ══════════════ */}
      <section className="page-break">
        <h2 className="section-title">4. Aspectos Metodológicos</h2>
        <p>
          Para evaluar el período, la Dirección de Planificación y Desarrollo solicitó a todas las áreas
          responsables sus reportes de ejecución de actividades. Para garantizar una medición objetiva y evitar que 
          proyectos con grandes volúmenes de metas distorsionen el promedio global, el cálculo de ejecución se rige por un método de <strong>Promedio de Porcentajes Individuales</strong>, ejecutado en tres niveles:
        </p>
        <div style={{ marginLeft: '16px', marginBottom: '16px', fontSize: '10pt' }}>
          <p style={{ marginBottom: '6px' }}>
            <strong>1. Nivel de Meta:</strong> Se calcula el cumplimiento de cada sub-producto de forma individual (ejecutado/programado), aplicando un tope del 100% para evitar que sobre-ejecuciones en una meta compensen artificialmente la inactividad en otra.
          </p>
          <p style={{ marginBottom: '6px' }}>
            <strong>2. Nivel de Proyecto:</strong> El avance de cada proyecto se obtiene promediando los porcentajes alcanzados por sus respectivos sub-productos activos.
          </p>
          <p>
            <strong>3. Nivel Institucional:</strong> La cifra final de cumplimiento es el resultado de promediar el avance de todos los proyectos institucionales vigentes.
          </p>
        </div>
        <p>
          Este método asegura que cada proyecto tenga un peso equivalente en la evaluación final, proporcionando una visión fiel del progreso de la gestión institucional. Los resultados se clasifican cualitativamente utilizando la siguiente <strong>Tabla de Semaforización</strong>:
        </p>
        <table className="methodology-table">
          <caption>Tabla de Semaforización</caption>
          <thead><tr><th>Rango</th><th>Nivel</th><th>Color</th></tr></thead>
          <tbody>
            <tr><td>85% – 100%</td><td>Alto</td><td><span className="dot dot-green" /></td></tr>
            <tr><td>60% – 84%</td><td>Medio</td><td><span className="dot dot-yellow" /></td></tr>
            <tr><td>0% – 59%</td><td>Bajo</td><td><span className="dot dot-red" /></td></tr>
          </tbody>
        </table>
        <p className="note">N/A indica que no hubo programación de metas para ese sub-producto en el período correspondiente.</p>
      </section>

      {/* ══════════════ 5. CUMPLIMIENTO ══════════════ */}
      {[
        {
          title: '5.1 Resumen General de Ejecución', comp: {
            highP: missionCompliance.highP + transversalCompliance.highP,
            medP: missionCompliance.medP + transversalCompliance.medP,
            lowP: missionCompliance.lowP + transversalCompliance.lowP,
            highNP: missionCompliance.highNP + transversalCompliance.highNP,
            totalP: missionCompliance.totalP + transversalCompliance.totalP,
            totalNP: missionCompliance.totalNP + transversalCompliance.totalNP,
            total: missionCompliance.total + transversalCompliance.total,
          }, isOverview: true
        },
        { title: '5.2 Áreas Misionales', comp: missionCompliance, isOverview: false },
        { title: '5.3 Áreas Transversales', comp: transversalCompliance, isOverview: false },
      ].map(({ title, comp, isOverview }) => {
        // Chart data
        const chartBars = [
          { label: 'Alto', value: comp.total > 0 ? ((comp.highP + comp.highNP) / comp.total) * 100 : 0, color: '#22c55e' },
          { label: 'Medio', value: comp.total > 0 ? (comp.medP / comp.total) * 100 : 0, color: '#eab308' },
          { label: 'Bajo', value: comp.total > 0 ? (comp.lowP / comp.total) * 100 : 0, color: '#ef4444' },
        ];
        const svgW = 420, svgH = 160, padL = 40, padB = 30, padT = 24, padR = 10;
        const chartW = svgW - padL - padR;
        const chartH = svgH - padT - padB;
        const barW = Math.floor(chartW / chartBars.length * 0.5);
        const gap = Math.floor(chartW / chartBars.length);
        const yTicks = [0, 25, 50, 75, 100];

        return (
          <section key={title} className="page-break">
            <h2 className="section-title">5. Análisis del Cumplimiento — {title}</h2>

            <p>
              Durante {periodLabel?.toLowerCase()}, {isOverview ? 'la institución en general registró' : 'estas áreas registraron'} <strong>{comp.totalP}</strong> metas
              programadas y <strong>{comp.totalNP}</strong> metas adicionales no previstas. Del total
              de <strong>{comp.total}</strong> metas:
            </p>

            {/* ── Table then Chart stacked ── */}
            <div style={{ marginBottom: '24px' }}>
              {/* Compliance Table */}
              <table>
                <thead><tr><th>Rango</th><th>Prog.</th><th>No prog.</th><th>Total</th><th>%</th></tr></thead>
                <tbody>
                  <tr className="row-green">
                    <td>85% – 100% (Alto)</td><td className="center">{comp.highP}</td>
                    <td className="center">{comp.highNP}</td><td className="center bold">{comp.highP + comp.highNP}</td>
                    <td className="center bold">{comp.total > 0 ? `${(((comp.highP + comp.highNP) / comp.total) * 100).toFixed(1)}%` : 'N/A'}</td>
                  </tr>
                  <tr className="row-yellow">
                    <td>60% – 84% (Medio)</td><td className="center">{comp.medP}</td>
                    <td className="center">0</td><td className="center bold">{comp.medP}</td>
                    <td className="center bold">{comp.total > 0 ? `${((comp.medP / comp.total) * 100).toFixed(1)}%` : 'N/A'}</td>
                  </tr>
                  <tr className="row-red">
                    <td>0% – 59% (Bajo)</td><td className="center">{comp.lowP}</td>
                    <td className="center">0</td><td className="center bold">{comp.lowP}</td>
                    <td className="center bold">{comp.total > 0 ? `${((comp.lowP / comp.total) * 100).toFixed(1)}%` : 'N/A'}</td>
                  </tr>
                  <tr className="totals-row">
                    <td><strong>TOTALES</strong></td><td className="center">{comp.totalP}</td>
                    <td className="center">{comp.totalNP}</td><td className="center">{comp.total}</td>
                    <td className="center">100%</td>
                  </tr>
                </tbody>
              </table>

              {/* SVG Bar Chart */}
              <div style={{ marginTop: '24px', textAlign: 'center', pageBreakInside: 'avoid' }}>
                <p style={{ fontWeight: 'bold', fontSize: '9pt', marginBottom: '12px', textAlign: 'center' }}>% Metas por nivel de cumplimiento</p>
                {comp.total === 0 ? (
                  <div style={{ color: '#6b7280', fontStyle: 'italic', padding: '20px' }}>Sin datos para el período</div>
                ) : (
                  <svg
                    width={svgW} height={svgH}
                    style={{ overflow: 'visible', display: 'block', margin: '0 auto' }}
                  >
                    {/* Y-axis gridlines + labels */}
                    {yTicks.map(t => {
                      const y = padT + chartH - (t / 100) * chartH;
                      return (
                        <g key={t}>
                          <line x1={padL} x2={padL + chartW} y1={y} y2={y} stroke="#e5e7eb" strokeWidth="0.8" />
                          <text x={padL - 4} y={y + 3.5} textAnchor="end" fontSize="8" fill="#6b7280">{t}%</text>
                        </g>
                      );
                    })}

                    {/* Bars */}
                    {chartBars.map((bar, i) => {
                      const barH = (bar.value / 100) * chartH;
                      const x = padL + i * gap + (gap - barW) / 2;
                      const y = padT + chartH - barH;
                      const labelY = padT + chartH + 14;
                      return (
                        <g key={bar.label}>
                          <rect
                            x={x} y={barH > 0 ? y : padT + chartH}
                            width={barW} height={Math.max(barH, 0)}
                            fill={bar.color}
                            rx="2"
                            style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' } as React.CSSProperties}
                          />
                          {bar.value > 0 && (
                            <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize="9" fontWeight="600" fill={bar.color}>
                              {bar.value.toFixed(1)}%
                            </text>
                          )}
                          <text x={x + barW / 2} y={labelY} textAnchor="middle" fontSize="9" fill="#374151">
                            {bar.label}
                          </text>
                        </g>
                      );
                    })}

                    {/* X-axis baseline */}
                    <line x1={padL} x2={padL + chartW} y1={padT + chartH} y2={padT + chartH} stroke="#9ca3af" strokeWidth="1" />
                    {/* Y-axis */}
                    <line x1={padL} x2={padL} y1={padT} y2={padT + chartH} stroke="#9ca3af" strokeWidth="1" />
                  </svg>
                )}

                {/* Source text */}
                <p style={{ fontSize: '8pt', color: '#6b7280', fontStyle: 'italic', marginTop: '16px', textAlign: 'center' }}>
                  Fuente: Tabla {title}
                </p>

                {isOverview && (
                  <div style={{ marginTop: '24px', background: '#f8fafc', padding: '12px', borderLeft: '3px solid #0D2D50', textAlign: 'left' }}>
                    <p style={{ marginTop: '0', fontSize: '8.5pt', textAlign: 'justify' }}>
                      <strong>Nivel de Cumplimiento Alto (≥ 85%):</strong>{' '}
                      {comp.highP + comp.highNP > 0 ? (
                        <>
                          Las métricas del período cerraron con una sólida concentración de metas ejecutadas satisfactoriamente, representando el{' '}
                          <strong>{comp.total > 0 ? (((comp.highP + comp.highNP) / comp.total) * 100).toFixed(1) : 0}%</strong> del total institucional. 
                          Este resultado se fundamenta en el cumplimiento efectivo de proyectos destacados como{' '}
                          {(() => {
                            const list = (isAnnual ? (projectProgress as any[]) : (quarterProgress as any[]))
                              .filter(p => (p.pct !== null && p.pct >= 85) || (p.progress !== undefined && p.progress >= 85))
                              .slice(0, 3)
                              .map(p => p.name);
                            return list.length > 0 ? list.join(', ') : 'diversas iniciativas operativas';
                          })()} y otras metas clave pautadas para el ciclo.
                        </>
                      ) : (
                        'No se registraron metas en el rango de cumplimiento alto durante este período.'
                      )}
                    </p>
                    
                    <p style={{ marginTop: '8px', fontSize: '8.5pt', textAlign: 'justify' }}>
                      <strong>Nivel de Cumplimiento Medio (60% – 84%):</strong>{' '}
                      {comp.medP > 0 ? (
                        <>
                          Se observó un avance parcial en el <strong>{comp.total > 0 ? ((comp.medP / comp.total) * 100).toFixed(1) : 0}%</strong> de los componentes. 
                          Este segmento refleja tareas que, si bien presentan ejecución, requieren seguimiento para alcanzar la optimización total, 
                          observándose principalmente en proyectos con desfasces ligeros en cronograma.
                        </>
                      ) : (
                        'Durante el período evaluado, no se identificaron productos con cumplimiento en el rango intermedio (60-84%), indicando un comportamiento equilibrado entre metas completadas y aquellas aún en fase inicial.'
                      )}
                    </p>
                    
                    <p style={{ marginTop: '8px', fontSize: '8.5pt', marginBottom: '0', textAlign: 'justify' }}>
                      <strong>Nivel de Cumplimiento Bajo (menor a 60%):</strong>{' '}
                      {comp.lowP > 0 ? (
                        <>
                          El <strong>{comp.total > 0 ? ((comp.lowP / comp.total) * 100).toFixed(1) : 0}%</strong> de las metas evaluadas se situó en el margen omisivo o de bajo progreso. 
                          Este volumen corresponde mayoritariamente a actividades con un avance técnico limitado frente a lo programado, 
                          incidiendo negativamente iniciativas como{' '}
                          {(() => {
                            const list = (isAnnual ? (projectProgress as any[]) : (quarterProgress as any[]))
                              .filter(p => (p.pct !== null && p.pct < 60) || (p.progress !== undefined && p.progress < 60))
                              .filter(p => p.pct !== null || p.progress !== undefined)
                              .slice(0, 3)
                              .map(p => p.name);
                            return list.length > 0 ? list.join(', ') : 'ciertos rubros operativos';
                          })()}{' '}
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
        <h2 className="section-title">6. Desempeño por Área</h2>
        {[
          { title: '6.1 Áreas Misionales', names: MISSION_AREAS },
          { title: '6.2 Áreas Transversales', names: transversalAreaNames },
        ].map(({ title, names }) => (
          <div key={title} style={{ marginBottom: '16px' }}>
            <h3>{title}</h3>
            <table>
              <thead><tr><th style={{ textAlign: 'left' }}>Área</th><th>% Ejecución</th><th>Desempeño</th></tr></thead>
              <tbody>
                {names.map(name => {
                  const perf = areaPerformance(name);
                  const { level, color, bg } = performanceLevel(perf);
                  return (
                    <tr key={name}>
                      <td style={{ textAlign: 'left' }}>{name}</td>
                      <td className="center">{perf !== null ? `${perf.toFixed(2)}%` : 'N/A'}</td>
                      <td className="center">
                        <span style={{ backgroundColor: bg, color, padding: '2px 8px', borderRadius: '4px', fontSize: '8pt', fontWeight: 600 }}>
                          {level}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ))}
        <p className="note">N/A indica que no hubo programación de metas en el período seleccionado.</p>
      </section>

      {/* ══════════════ 7. MATRICES POR ÁREA ══════════════ */}
      <section className="page-break">
        <h2 className="section-title">7. Matrices de Actividades por Área</h2>

        {[
          { title: '7.1 Áreas Misionales', names: MISSION_AREAS },
          { title: '7.2 Áreas Transversales', names: transversalAreaNames },
        ].map(({ title, names }, idx) => (
          <div key={title} className={idx > 0 ? "page-break" : ""}>
            <h3>{title}</h3>
            {names.map(areaName => {
              const areaProjects = isAnnual
                ? projectProgress.filter(p => p.area === areaName)
                : quarterProgress.filter(p => p.area === areaName);
              if (areaProjects.length === 0) return null;

              const article = getArticle(areaName);
              const areaTitle = `${article} ${areaName}`.trim();
              const totalProducts = areaProjects.length;
              const perf = areaPerformance(areaName);

              let summaryText = `${areaTitle} posee un total de ${totalProducts} ${totalProducts === 1 ? 'producto institucional' : 'productos institucionales'}.`;
              if (isAnnual) {
                if (perf !== null) summaryText += ` Para el año evaluado, logró un cumplimiento general de ${perf.toFixed(2)}%.`;
              } else {
                const subs = areaProjects.flatMap((p: any) => p.spData || []);
                const programmedCount = subs.filter((d: any) => d.programmed > 0).length;
                const nonProgrammedCount = subs.filter((d: any) => d.programmed === 0 && d.executed > 0).length;
                if (programmedCount > 0) {
                  summaryText += ` Para el trimestre evaluado, se programaron ${programmedCount} ${programmedCount === 1 ? 'meta específica' : 'metas específicas'}, logrando un cumplimiento general de ${perf?.toFixed(2)}%.`;
                } else {
                  summaryText += ` Para el trimestre evaluado, no se reportaron metas programadas.`;
                }
                if (nonProgrammedCount > 0) {
                  summaryText += ` Adicionalmente, se destaca la ejecución de ${nonProgrammedCount} ${nonProgrammedCount === 1 ? 'meta no prevista' : 'metas no previstas'}, demostrando iniciativa en la gestión.`;
                }
              }

              // Identify underperforming projects (execution < 79% when something was programmed)
              const underperformingProjects: { projName: string; spName: string; pct: number | null; key: string }[] = [];
              areaProjects.forEach((proj: any) => {
                const sps = isAnnual ? proj.spProgress : proj.spData;
                sps?.forEach((sp: any) => {
                  if (isAnnual) {
                    // Annual: flag if goal > 0 but progress < 79%
                    if (sp.annualGoal > 0 && sp.progress < 79) {
                      underperformingProjects.push({
                        projName: proj.name, spName: sp.name || 'N/A',
                        pct: sp.progress, key: `${proj.id}-${sp.id}`,
                      });
                    }
                  } else {
                    // Quarterly: flag if programmed > 0 but executed is low (pct < 79%)
                    const pct = sp.pct ?? 0;
                    if (sp.programmed > 0 && pct < 79) {
                      underperformingProjects.push({
                        projName: proj.name, spName: sp.name || 'N/A',
                        pct: pct, key: `${proj.id}-${sp.id}`,
                      });
                    }
                  }
                });
              });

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
                      {areaProjects.map((proj: any) => {
                        const sps = isAnnual ? proj.spProgress : proj.spData;
                        return sps?.map((sp: any, si: number) => (
                          <tr key={`${proj.id}-${sp.id}`}>
                            {si === 0 && (
                              <td rowSpan={sps.length} style={{ verticalAlign: 'top', fontWeight: 500 }}>
                                {proj.name}
                              </td>
                            )}
                            <td>{sp.name || 'N/A'}</td>
                            <td className="center">{sp.unitOfMeasure || 'N/A'}</td>
                            <td className="center">{sp.annualGoal > 0 ? sp.annualGoal : 'N/A'}</td>
                            {!isAnnual && <td className="center">{sp.programmed ?? 'N/A'}</td>}
                            {!isAnnual && <td className="center">{sp.executed ?? 'N/A'}</td>}
                            <td className="center bold">
                              {isAnnual
                                ? sp.annualGoal > 0 ? `${sp.progress.toFixed(1)}%` : 'N/A'
                                : sp.pct !== null ? `${sp.pct.toFixed(1)}%` : 'N/A'}
                            </td>
                            <td className="center">
                              <span style={{
                                ...statusStyle(sp.status),
                                display: 'inline-block',
                                padding: '1px 6px',
                                borderRadius: '3px',
                                fontSize: '7pt',
                                fontWeight: 600,
                                backgroundColor: statusStyle(sp.status).bg,
                                color: statusStyle(sp.status).color,
                              }}>
                                {sp.status}
                              </span>
                            </td>
                          </tr>
                        ));
                      })}
                    </tbody>
                  </table>

                  {/* ── Justificaciones para proyectos con ejecución < 79% ── */}
                  {underperformingProjects.length > 0 && (
                    <div className="justification-block">
                      <h5 className="justification-title">Justificación de Productos con Baja Ejecución</h5>
                      {underperformingProjects.map(({ projName, spName, pct, key }) => (
                        <div key={key} className="justification-item">
                          <div className="justification-header" style={{ marginBottom: '4px', fontSize: '8pt', color: '#1e293b', display: 'flex', gap: '4px' }}>
                            <span>•</span>
                            <span>
                              El subproducto <strong>{spName}</strong>, del producto <strong>{projName}</strong>, tuvo una ejecución baja ({(pct ?? 0).toFixed(1)}%) debido a:
                            </span>
                          </div>
                          <textarea
                            className="justification-input"
                            placeholder="Escriba la justificación para este proyecto..."
                            value={justifications[key] || ''}
                            onChange={(e) => updateJustification(key, e.target.value)}
                            rows={3}
                          />
                          {/* Print-only: render text instead of textarea */}
                          {justifications[key] && (
                            <p className="justification-print-text">
                              {justifications[key]}
                            </p>
                          )}
                        </div>
                      ))}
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
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9pt', pageBreakInside: 'avoid' }}>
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

// ─── Root page with Suspense boundary for useSearchParams ─────────────────
export default function PoaPrint2026() {
  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        /* ══ Global @page — footer with page number on ALL pages ══ */
        @page {
          size: letter portrait;
          margin: 2.2cm 1.8cm 2.2cm 1.8cm;

          @top-left {
            content: "Dirección de Planificación y Desarrollo";
            font-size: 7pt;
            font-family: 'Inter', Arial, sans-serif;
            color: #999;
          }
          @top-right {
            content: "Informe de Seguimiento POA 2026";
            font-size: 7pt;
            font-family: 'Inter', Arial, sans-serif;
            color: #999;
          }

          @bottom-left {
            content: "Ministerio de Cultura";
            font-size: 7pt;
            font-family: 'Inter', Arial, sans-serif;
            color: #999;
          }
          @bottom-center {
            content: "— Página " counter(page) " —";
            font-size: 8pt;
            font-family: 'Inter', Arial, sans-serif;
            color: #666;
          }
          @bottom-right {
            content: "POA 2026";
            font-size: 7pt;
            font-family: 'Inter', Arial, sans-serif;
            color: #999;
          }
        }

        /* ══ No footer/header on the FIRST page (cover) ══ */
        @page :first {
          counter-reset: page 0;
          margin: 1.5cm 1.8cm;
          @top-left { content: none; }
          @top-right { content: none; }
          @bottom-left { content: none; }
          @bottom-center { content: none; }
          @bottom-right { content: none; }
        }

        /* ══ No footer/header on the TOC page ══ */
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

        html, body {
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

        /* ── Toolbar ── */
        .toolbar {
          position: sticky;
          top: 0;
          z-index: 50;
          background: #0D2D50;
          color: white;
          border-bottom: 1px solid #e2e8f0;
          padding: 12px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 10pt;
          font-weight: 500;
          max-width: 100%;
        }
        .toolbar button {
          background: white;
          color: #0D2D50;
          border: none;
          padding: 8px 20px;
          border-radius: 6px;
          font-weight: 700;
          font-size: 10pt;
          cursor: pointer;
        }
        .toolbar button:hover { opacity: 0.85; }

        /* ── Cover ── */
        .cover {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          justify-content: center;
          min-height: 800px;
          text-align: center !important;
          page-break-after: always;
        }
        .cover * { text-align: center !important; }
        .cover-logo { width: 180px; height: auto; margin: 0 auto 60px; }
        .cover h1 { font-size: 20pt; color: #0D2D50; margin-bottom: 10px; }
        .cover-divider { width: 80px; height: 3px; background: #0D2D50; margin: 0 auto 20px; }
        .cover-period { font-size: 13pt; color: #374151; margin-bottom: 4px; }
        .cover-months { font-size: 11pt; color: #6b7280; text-transform: capitalize; }
        .cover-footer {
          margin-top: auto;
          padding-top: 80px;
          font-size: 9pt;
          line-height: 1.8;
          text-align: center !important;
          align-self: stretch;
        }
        .cover-date { margin-top: 16px; color: #6b7280; }

        /* ── TOC page (no special class needed, page-break handles separation) ── */

        /* ── Sections ── */
        .section-title {
          font-size: 12pt;
          font-weight: 700;
          color: #0D2D50;
          border-bottom: 2px solid #0D2D50;
          padding-bottom: 4px;
          margin: 16px 0 10px;
          page-break-after: avoid;
        }
        h3 {
          font-size: 10pt;
          font-weight: 600;
          color: #0D2D50;
          margin: 12px 0 6px;
          page-break-after: avoid;
        }
        h4 {
          font-size: 9.5pt;
          font-weight: 600;
          color: #0D2D50;
          margin: 8px 0 4px;
          page-break-after: avoid;
        }
        p { margin-bottom: 8px; text-align: justify; }
        ul { padding-left: 1.4em; margin-bottom: 8px; }
        li { margin-bottom: 4px; }

        /* ── TOC ── */
        .toc { list-style: none; padding: 0; }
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
          color: #0D2D50;
          min-width: 16px;
          width: 32px;
          text-align: right;
          border: none;
          background: transparent;
          font-family: inherit;
          font-size: inherit;
        }

        /* ── KPI Grid ── */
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
        .kpi-value { font-size: 16pt; font-weight: 700; color: #0D2D50; }
        .kpi-label { font-size: 7pt; color: #6b7280; margin-top: 2px; text-transform: uppercase; letter-spacing: 0.5px; }

        /* ── Tables ── */
        table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 8pt; background: white; }
        th { background: #0D2D50 !important; color: white !important; padding: 6px; text-align: center; font-weight: 600; }
        td { padding: 5px 6px; border: 1px solid #d1d5db; vertical-align: middle; background: white; }
        tr:nth-child(even) td { background: #f9fafb; }
        .center { text-align: center; }
        .bold { font-weight: 600; }
        .totals-row { background: #f1f5f9; }
        .totals-row td { font-weight: 600; }
        caption { font-size: 9pt; font-weight: 600; margin-bottom: 4px; text-align: center; }

        .methodology-table { max-width: 400px; margin: 12px auto; }

        /* ── Formula ── */
        .formula {
          text-align: center;
          margin: 14px 0;
          font-size: 10pt;
        }
        .fraction {
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          vertical-align: middle;
          margin: 0 6px;
        }
        .fraction span:first-child { border-bottom: 1px solid #333; padding: 0 8px 2px; }
        .fraction span:last-child { padding: 2px 8px 0; }

        /* ── Dots ── */
        .dot { display: inline-block; width: 16px; height: 12px; border-radius: 3px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .dot-green { background: #16a34a !important; }
        .dot-yellow { background: #ca8a04 !important; }
        .dot-red { background: #dc2626 !important; }

        /* ── Compliance table row colors ── */
        .row-green, .row-green td {
          background-color: #d1fae5 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .row-yellow, .row-yellow td {
          background-color: #fef3c7 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .row-red, .row-red td {
          background-color: #fee2e2 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }

        /* ── Axes ── */
        .axes-list { padding-left: 1.4em; }
        .axes-list li { margin-bottom: 6px; font-size: 9pt; }

        /* ── Notes ── */
        .note { font-size: 7.5pt; color: #6b7280; font-style: italic; text-align: center; }

        /* ── Area Matrix ── */
        .area-matrix { margin-bottom: 16px; }
        .summary-text {
          font-size: 9.5pt;
          line-height: 1.5;
          color: #1e293b;
          background: #f8fafc;
          border-left: 3px solid #0D2D50;
          padding: 8px 12px;
          margin-bottom: 12px;
          text-align: justify;
        }

        /* ── Justification Blocks ── */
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
        .justification-item:last-child { margin-bottom: 0; }
        .justification-header {
          margin-bottom: 4px;
        }
        .justification-proj {
          font-size: 8pt;
          font-weight: 600;
          color: #1e293b;
        }
        .justification-sp {
          font-size: 7.5pt;
          color: #64748b;
          margin-left: 6px;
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
        /* Print-only rendered text (hidden on screen) */
        .justification-print-text {
          display: none;
        }

        /* ── Signatures ── */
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
        .signature-input::placeholder { font-weight: normal; font-style: italic; color: #9ca3af; }

        /* ── Page breaks ── */
        .page-break { page-break-before: always; }

        @media print {
          html, body { background: white !important; }
          .no-print { display: none !important; }
          .print-report { max-width: none; padding: 0; background: white; }
          .toolbar { display: none !important; }

          /* ── Force color printing on ALL elements ── */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }

          /* ── Force background colors on table rows ── */
          tr, td, th {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* ── KPI cards ── */
          .kpi-card {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            background: white !important;
            break-inside: avoid;
          }

          /* ── Status badges (inline style bg) ── */
          span[style*="background"] {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* ── SVG charts (Recharts) ── */
          svg, svg *, .recharts-wrapper, .recharts-surface {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            overflow: visible !important;
          }
          svg rect, svg path, svg circle, svg line, svg polygon {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .recharts-bar-rectangle rect,
          .recharts-bar-rectangle path {
            shape-rendering: crispEdges;
          }

          /* ── Justification blocks ── */
          .justification-input { display: none !important; }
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
          body { background: #cbd5e1; }
          .print-report {
            background: white;
            box-shadow: 0 4px 30px rgba(0,0,0,0.10);
            border-radius: 0;
            margin: 0 auto;
          }
          /* Visual page separators on screen */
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
      <Suspense fallback={<div className="p-10"><Skeleton className="h-20 w-full" /></div>}>
        <PrintContent />
      </Suspense>
    </>
  );
}
