
'use client';

<<<<<<< HEAD
import React, { useEffect, useState, useMemo, useTransition } from 'react';
import Link from 'next/link';
import { ArrowLeft, Printer, FileDown, ChevronDown, ChevronRight } from 'lucide-react';
=======
import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Printer, ChevronDown, ChevronRight } from 'lucide-react';
>>>>>>> 4adcc859f5f5aab4b6c9353dc0c190d0d4b7e77a
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getPoaMonitoringData, getProjects, getAreas } from '@/lib/data';
import type { Project, SubProduct, PoaMonitoringData, AreaDetails, QuarterlyData } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { q1Data, q2Data } from '@/lib/poa-data';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
<<<<<<< HEAD
import { generateWordDocumentAction } from '@/app/actions';
=======
>>>>>>> 4adcc859f5f5aab4b6c9353dc0c190d0d4b7e77a
import {
  Bar, BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid,
} from 'recharts';

type Quarter = '1' | '2' | '3' | '4';
type TabId = Quarter | 'general';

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
  '1': 'Trimestre 1 (Ene–Mar)',
  '2': 'Trimestre 2 (Abr–Jun)',
  '3': 'Trimestre 3 (Jul–Sep)',
  '4': 'Trimestre 4 (Oct–Dic)',
};

const STATUS_COLORS: Record<string, string> = {
  Completado: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'En Ejecución': 'bg-blue-100 text-blue-800 border-blue-200',
  Retrasado: 'bg-amber-100 text-amber-800 border-amber-200',
  Planificado: 'bg-slate-100 text-slate-700 border-slate-200',
  'Sin Ejecución': 'bg-red-100 text-red-800 border-red-200',
  Cancelado: 'bg-gray-100 text-gray-600 border-gray-200',
  Pospuesto: 'bg-purple-100 text-purple-800 border-purple-200',
};

// ─── Helpers ────────────────────────────────────────────────────────────────

function barColor(level: string) {
  if (level === 'Alto') return '#16a34a';
  if (level === 'Medio') return '#ca8a04';
  return '#dc2626';
}

function performanceLevel(pct: number | null): { level: string; color: string; bg: string } {
  if (pct === null) return { level: 'N/A', color: 'text-slate-500', bg: 'bg-slate-100' };
  if (pct >= 85) return { level: 'Alto', color: 'text-emerald-700', bg: 'bg-emerald-100' };
  if (pct >= 60) return { level: 'Medio', color: 'text-amber-700', bg: 'bg-amber-100' };
  return { level: 'Bajo', color: 'text-red-700', bg: 'bg-red-100' };
}

function ProgressBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.min((value / max) * 100, 100);
  const color = pct >= 85 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-400' : 'bg-red-500';
  return (
    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
      <div className={cn('h-2 rounded-full transition-all', color)} style={{ width: `${pct}%` }} />
    </div>
  );
}


// ─── Section components ──────────────────────────────────────────────────────

function SectionTitle({ number, title }: { number: string; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-4 mt-8 first:mt-0">
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0D2D50] text-white text-sm font-bold shrink-0">
        {number}
      </div>
      <h2 className="text-lg font-bold text-[#0D2D50]">{title}</h2>
    </div>
  );
}

function KpiCard({ value, label, sub }: { value: string | number; label: string; sub?: string }) {
  return (
    <div className="border rounded-xl p-4 text-center bg-white shadow-sm">
      <div className="text-3xl font-bold text-[#0D2D50]">{value}</div>
      <div className="text-xs text-muted-foreground mt-1 font-medium">{label}</div>
      {sub && <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

function ComplianceChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} barSize={60} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
        <YAxis tickFormatter={v => `${v}%`} domain={[0, 100]} tick={{ fontSize: 11 }} />
        <Tooltip formatter={(v: number) => [`${v.toFixed(1)}%`, 'Porcentaje']} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={barColor(entry.name)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function ComplianceTable({ high, medium, low, highNP, totalP, totalNP }: {
  high: number; medium: number; low: number; highNP: number; totalP: number; totalNP: number;
}) {
  const total = totalP + totalNP;
  return (
    <table className="w-full text-sm border rounded-lg overflow-hidden">
      <thead>
        <tr className="bg-[#0D2D50] text-white text-xs">
          <th className="p-2 text-left">Rango</th>
          <th className="p-2 text-center">Prog.</th>
          <th className="p-2 text-center">No prog.</th>
          <th className="p-2 text-center">Total</th>
          <th className="p-2 text-center">%</th>
        </tr>
      </thead>
      <tbody className="text-xs">
        <tr className="bg-emerald-50">
          <td className="p-2 font-medium">85% – 100% (Alto)</td>
          <td className="p-2 text-center">{high}</td>
          <td className="p-2 text-center">{highNP}</td>
          <td className="p-2 text-center font-semibold">{high + highNP}</td>
          <td className="p-2 text-center font-bold text-emerald-700">
            {total > 0 ? `${(((high + highNP) / total) * 100).toFixed(1)}%` : 'N/A'}
          </td>
        </tr>
        <tr className="bg-amber-50">
          <td className="p-2 font-medium">60% – 84% (Medio)</td>
          <td className="p-2 text-center">{medium}</td>
          <td className="p-2 text-center">0</td>
          <td className="p-2 text-center font-semibold">{medium}</td>
          <td className="p-2 text-center font-bold text-amber-700">
            {total > 0 ? `${((medium / total) * 100).toFixed(1)}%` : 'N/A'}
          </td>
        </tr>
        <tr className="bg-red-50">
          <td className="p-2 font-medium">0% – 59% (Bajo)</td>
          <td className="p-2 text-center">{low}</td>
          <td className="p-2 text-center">0</td>
          <td className="p-2 text-center font-semibold">{low}</td>
          <td className="p-2 text-center font-bold text-red-700">
            {total > 0 ? `${((low / total) * 100).toFixed(1)}%` : 'N/A'}
          </td>
        </tr>
        <tr className="bg-muted font-semibold text-xs">
          <td className="p-2">TOTALES</td>
          <td className="p-2 text-center">{totalP}</td>
          <td className="p-2 text-center">{totalNP}</td>
          <td className="p-2 text-center">{total}</td>
          <td className="p-2 text-center">100%</td>
        </tr>
      </tbody>
    </table>
  );
}

function getArticle(areaName: string) {
  if (areaName.startsWith("Dirección") || areaName.startsWith("Comisión") || areaName.startsWith("Oficina") || areaName.startsWith("Gobernación")) return "La";
  if (areaName.startsWith("Viceministerio")) return "El";
  return "";
}

function sanitizeValue(v: any): number {
  if (typeof v === 'number') return v;
  if (v === 'N/A' || v === null || v === undefined) return 0;
  const num = parseFloat(v);
  return isNaN(num) ? 0 : num;
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function PoaReport2026() {
  const [activeTab, setActiveTab] = useState<TabId>('1');
  const [projects, setProjects] = useState<Project[]>([]);
  const [areas, setAreas] = useState<AreaDetails[]>([]);
  const [monitoringData, setMonitoringData] = useState<Record<string, PoaMonitoringData['quarters']>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [expandedAreas, setExpandedAreas] = useState<Record<string, boolean>>({});
  const [justifications, setJustifications] = useState<Record<string, string>>({});
<<<<<<< HEAD
  const [isDownloadingWord, startWordDownload] = useTransition();
=======
>>>>>>> 4adcc859f5f5aab4b6c9353dc0c190d0d4b7e77a

  useEffect(() => {
    const saved = localStorage.getItem('justifications_2026');
    if (saved) {
      try { setJustifications(JSON.parse(saved)); } catch (e) {}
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
        const sps = (project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct]);
        sps.forEach(sp => {
          const key = `${project.id}-${sp.id}`;
          const fullKey = `${key}-${YEAR}`;
          if (monMap.has(fullKey)) {
            const raw = monMap.get(fullKey)!;
            const clean: any = {};
            ['1','2','3','4'].forEach(q => {
              clean[q] = {
                programmed: sanitizeValue(raw[q as Quarter]?.programmed),
                executed: sanitizeValue(raw[q as Quarter]?.executed),
                status: raw[q as Quarter]?.status || 'Sin Ejecución',
                observation: raw[q as Quarter]?.observation || '',
              };
            });
            md[key] = clean;
          } else {
            const q1 = q1Data[`${project.name}/${sp.name}`] || {};
            const q2 = q2Data[`${project.name}/${sp.name}`] || {};
            md[key] = {
              '1': { status: 'Sin Ejecución', ...q1, programmed: sanitizeValue(q1.programmed), executed: sanitizeValue(q1.executed) },
              '2': { status: 'Sin Ejecución', ...q2, programmed: sanitizeValue(q2.programmed), executed: sanitizeValue(q2.executed) },
              '3': { programmed: 0, executed: 0, status: 'Sin Ejecución' },
              '4': { programmed: 0, executed: 0, status: 'Sin Ejecución' },
            };
          }
        });
      });
      setMonitoringData(md);
      setIsLoading(false);
    }
    fetchData();
  }, []);

  // ── Project progress (annual, ignoring zero-goal SPs) ────────────────────
  const projectProgress = useMemo(() => {
    return projects.map(project => {
      const sps = project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
      const spProgress = sps.map(sp => {
        const data = monitoringData[`${project.id}-${sp.id}`];
        const totalExecuted = ['1','2','3','4'].reduce((s, q) => s + (data?.[q as Quarter]?.executed || 0), 0);
        const annualGoal = sp.annualGoal || 0;
        let progress = 0;
        if (annualGoal > 0) progress = Math.min((totalExecuted / annualGoal) * 100, 100);
        else if (totalExecuted > 0) progress = 100;

        // find latest status
        let status: QuarterlyData['status'] = 'Sin Ejecución';
        if (data) {
          for (const q of ['4','3','2','1']) {
            const s = data[q as Quarter]?.status;
            if (s && s !== 'Sin Ejecución') { status = s; break; }
          }
        }
        return { id: sp.id, name: sp.name, annualGoal, progress, status };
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

  // ── Quarter SP progress ────────────────────────────────────────────────────
  const quarterProgress = useMemo(() => {
    if (!['1','2','3','4'].includes(activeTab)) return [];
    return projects.map(project => {
      const sps = project.subProducts?.length ? project.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
      const spData = sps.map(sp => {
        const d = monitoringData[`${project.id}-${sp.id}`]?.[activeTab as Quarter];
        const prog = d?.programmed ?? 0;
        const exec = d?.executed ?? 0;
        // Only assign a percentage when there are programmed goals
        // Sub-products with programmed=0 (non-programmed activity) must NOT get 100%
        const pct = prog > 0 ? Math.min((exec / prog) * 100, 100) : null;
        return { id: sp.id, name: sp.name, programmed: prog, executed: exec, pct, status: d?.status ?? 'Sin Ejecución' };
      });
      // Align with poa-monitoring
      const activeSp = spData.filter(sp => sp.status !== 'Cancelado' && sp.status !== 'Pospuesto');
      const relevantSp = activeSp.filter(sp => sp.programmed > 0);
      const totalPct = relevantSp.reduce((s, sp) => s + (sp.pct || 0), 0);
      const pct = relevantSp.length > 0 ? Math.min(totalPct / relevantSp.length, 100) : null;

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
  }, [projects, monitoringData, activeTab]);

  // ── Compliance stats by area type ─────────────────────────────────────────
  function calcCompliance(areaNames: string[], quarter: Quarter | 'annual') {
    const filteredProjects = projects.filter(p => areaNames.includes(p.area));
    let allItems: { programmed: number; executed: number }[] = [];

    filteredProjects.forEach(p => {
      const sps = p.subProducts?.length ? p.subProducts : [{ id: 'default', name: 'N/A' } as SubProduct];
      sps.forEach(sp => {
        const data = monitoringData[`${p.id}-${sp.id}`];
        if (!data) return;
        if (quarter === 'annual') {
          const tp = ['1','2','3','4'].reduce((s, q) => s + (data[q as Quarter]?.programmed || 0), 0);
          const te = ['1','2','3','4'].reduce((s, q) => s + (data[q as Quarter]?.executed || 0), 0);
          if (tp > 0 || te > 0) allItems.push({ programmed: tp, executed: te });
        } else {
          const d = data[quarter];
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

  // ── Area performance ───────────────────────────────────────────────────────
  function areaPerformance(areaName: string, quarter: Quarter | 'annual'): number | null {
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
      if (valid.length === 0) {
        return areaProj.some(p => p.executed > 0) ? 100 : null;
      }
      return Math.min(valid.reduce((s, p) => s + (p.pct ?? 0), 0) / valid.length, 100);
    }
  }

  const isAnnual = activeTab === 'general';
  const quarter = isAnnual ? 'annual' : activeTab as Quarter;

  // ── Summary KPIs ────────────────────────────────────────────────────────────
  const summaryKpis = useMemo(() => {
    let completed = 0, inProgress = 0, planned = 0, noProgress = 0;
    let quarterlyExecution = 0;

    if (quarter === 'annual') {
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
  }, [projectProgress, quarterProgress, quarter]);

  // ── Top 10 Subproducts (>80%) ────────────────────────────────────────────
  const topProducts = useMemo(() => {
    let allSp: { projName: string; spName: string; pct: number }[] = [];
    if (quarter === 'annual') {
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
  }, [projectProgress, quarterProgress, quarter]);

  // ── Print handler ───────────────────────────────────────────────────────────
  const handlePrint = () => {
    const url = `/poa-monitoring/report-2026/print?quarter=${activeTab}`;
    window.open(url, '_blank');
  };

<<<<<<< HEAD
  // ── Word download handler ────────────────────────────────────────────────────
  const handleWordDownload = () => {
    startWordDownload(async () => {
      const contentEl = document.getElementById('report-2026-content');
      if (!contentEl) return;

      const htmlContent = contentEl.innerHTML;

      const wordStyles = `
        @page { margin: 2cm; }
        body { font-family: 'Calibri', 'Arial', sans-serif; font-size: 11pt; color: #1a1a1a; line-height: 1.5; }
        h1 { font-size: 18pt; color: #0D2D50; font-weight: bold; margin: 24pt 0 12pt; }
        h2 { font-size: 14pt; color: #0D2D50; font-weight: bold; margin: 18pt 0 10pt; border-bottom: 2px solid #0D2D50; padding-bottom: 4pt; }
        h3 { font-size: 12pt; color: #0D2D50; font-weight: bold; margin: 12pt 0 6pt; }
        p { margin: 6pt 0; text-align: justify; }
        table { width: 100%; border-collapse: collapse; margin: 12pt 0; font-size: 10pt; }
        th { background-color: #0D2D50; color: white; padding: 8pt; text-align: left; font-weight: bold; }
        td { padding: 6pt 8pt; border: 1pt solid #d1d5db; vertical-align: top; }
        tr:nth-child(even) td { background-color: #f9fafb; }
        .no-print { display: none !important; }
        strong { font-weight: bold; }
        ul { margin: 6pt 0; padding-left: 20pt; }
        li { margin: 3pt 0; }
        .text-\[\#0D2D50\] { color: #0D2D50; }
        .font-bold { font-weight: bold; }
        .text-sm { font-size: 10pt; }
        .text-xs { font-size: 8.5pt; }
        .text-justify { text-align: justify; }
        .bg-\[\#0D2D50\] { background-color: #0D2D50; color: white; }
        .border { border: 1pt solid #e5e7eb; }
        .rounded-xl, .rounded-lg { border-radius: 4pt; }
        .p-4, .p-5 { padding: 10pt; }
        .space-y-2 > * + * { margin-top: 6pt; }
        .space-y-3 > * + * { margin-top: 8pt; }
        .grid { display: block; }
        .flex { display: block; }
        .hidden, .no-print { display: none !important; }
      `;

      const result = await generateWordDocumentAction(htmlContent, wordStyles);

      if (result.success && result.data) {
        const byteChars = atob(result.data);
        const byteArr = new Uint8Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) byteArr[i] = byteChars.charCodeAt(i);
        const blob = new Blob([byteArr], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const period = activeTab === 'general' ? 'Anual' : `T${activeTab}`;
        a.download = `Informe-POA-2026-${period}.docx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        alert('No se pudo generar el documento Word. Intente de nuevo.');
      }
    });
  };

=======
>>>>>>> 4adcc859f5f5aab4b6c9353dc0c190d0d4b7e77a
  // ─────────────────────────────────────────────────────────────────────────
  if (isLoading) return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <Skeleton className="h-10 w-80" />
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}
      </div>
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );

<<<<<<< HEAD
  const transversalAreaNames = areas.filter(a => !MISSION_AREAS.includes(a.name)).map(a => a.name);
  const missionCompliance = calcCompliance(MISSION_AREAS, quarter);
  const transversalCompliance = calcCompliance(transversalAreaNames, quarter);

  const allAreaNames = [...MISSION_AREAS, ...transversalAreaNames];
=======
  const transversalAreaNames = Array.from(new Set(areas.filter(a => !MISSION_AREAS.includes(a.name)).map(a => a.name)));
  const missionCompliance = calcCompliance(MISSION_AREAS, quarter);
  const transversalCompliance = calcCompliance(transversalAreaNames, quarter);

>>>>>>> 4adcc859f5f5aab4b6c9353dc0c190d0d4b7e77a
  const periodLabel = isAnnual ? `Año ${YEAR}` : QUARTER_LABELS[activeTab as Quarter];

  // ─── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">

      {/* ── Top bar ── */}
      <div className="flex items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0D2D50]">
            Informe de Monitoreo POA {YEAR}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Ministerio de Cultura · Dirección de Planificación y Desarrollo
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handlePrint} variant="outline" size="sm">
            <Printer className="mr-2 h-4 w-4" /> Imprimir / Guardar PDF
          </Button>
<<<<<<< HEAD
          <Button
            onClick={handleWordDownload}
            variant="outline"
            size="sm"
            disabled={isDownloadingWord}
          >
            <FileDown className="mr-2 h-4 w-4" />
            {isDownloadingWord ? 'Generando...' : 'Descargar Word'}
          </Button>
=======
>>>>>>> 4adcc859f5f5aab4b6c9353dc0c190d0d4b7e77a
          <Button asChild variant="outline" size="sm">
            <Link href="/poa-monitoring">
              <ArrowLeft className="mr-2 h-4 w-4" /> Volver
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/poa-monitoring/report">
              Ver Informe 2025
            </Link>
          </Button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <Tabs defaultValue="1" className="w-full no-print" onValueChange={v => setActiveTab(v as TabId)}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="1">T1 Ene–Mar</TabsTrigger>
          <TabsTrigger value="2">T2 Abr–Jun</TabsTrigger>
          <TabsTrigger value="3">T3 Jul–Sep</TabsTrigger>
          <TabsTrigger value="4">T4 Oct–Dic</TabsTrigger>
          <TabsTrigger value="general">Informe General</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* ══════════════════════════════════════════════════════════════════
          PRINTABLE CONTENT
      ══════════════════════════════════════════════════════════════════ */}
      <div id="report-2026-content" className="space-y-10">

        {/* ── Period header (screen) ── */}
        <div className="flex items-center gap-3 no-print">
          <div className="h-1 flex-1 bg-gradient-to-r from-[#0D2D50] to-transparent rounded" />
          <span className="text-sm font-semibold text-[#0D2D50] uppercase tracking-wide">{periodLabel}</span>
          <div className="h-1 flex-1 bg-gradient-to-l from-[#0D2D50] to-transparent rounded" />
        </div>

        {/* ══ 1. RESUMEN EJECUTIVO ══ */}
        <section>
          <SectionTitle number="1" title="Resumen Ejecutivo" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            <KpiCard value={summaryKpis.total} label="Proyectos" />
            <KpiCard value={summaryKpis.completed} label="Completados" />
            <KpiCard value={summaryKpis.inProgress} label="En Ejecución" />
            <KpiCard value={summaryKpis.planned} label="Planificados" />
            <KpiCard value={summaryKpis.noProgress} label="Sin Ejecución" />
            <KpiCard value={`${summaryKpis.quarterlyExecution.toFixed(1)}%`} label="Ejecución General" />
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border text-sm leading-relaxed space-y-2 text-justify">
            <p>
              El presente informe evalúa la ejecución del Plan Operativo Anual (POA) {YEAR} del Ministerio de
              Cultura (MINC) durante <strong>{periodLabel.toLowerCase()}</strong>. Las áreas misionales y
              transversales registraron un total de{' '}
              <strong>{missionCompliance.totalP + transversalCompliance.totalP}</strong> metas programadas, con{' '}
              <strong>{missionCompliance.totalNP + transversalCompliance.totalNP}</strong> metas adicionales
              ejecutadas sin programación previa.
            </p>
            <p>
              Del total de <strong>{summaryKpis.total}</strong> proyectos institucionales en el POA,{' '}
              <strong>{summaryKpis.completed}</strong> han alcanzado su cumplimiento y{' '}
              <strong>{summaryKpis.inProgress}</strong> se encuentran en proceso de ejecución. La ejecución general
              del período es de <strong>{summaryKpis.quarterlyExecution.toFixed(2)}%</strong>.
            </p>
            {topProducts.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-200">
                <p className="font-bold mb-3 text-[#0D2D50]">A continuación se presenta la lista de productos con ejecución alta durante {periodLabel.toLowerCase()}:</p>
                <div className="space-y-2">
                  {topProducts.map((p, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#0D2D50] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                        {i + 1}
                      </div>
                      <div className="text-sm">
                        <span className="font-bold text-slate-800">{p.projName}</span>
                        <span className="text-slate-400 mx-2">/</span>
                        <span className="text-slate-600">{p.spName}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ══ 2. MARCO INSTITUCIONAL ══ */}
        <section>
          <SectionTitle number="2" title="Marco Institucional" />
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-slate-50 rounded-xl p-5 border">
              <h3 className="font-bold text-[#0D2D50] mb-2 text-sm uppercase tracking-wide">Misión</h3>
              <p className="text-sm text-justify leading-relaxed">
                Conducir el Sistema Nacional de Cultura, mediante la formulación y aplicación de políticas
                públicas, de manera eficiente, participativa, inclusiva y diversa, salvaguardando el patrimonio
                cultural, las manifestaciones creativas y los derechos culturales.
              </p>
            </div>
            <div className="bg-slate-50 rounded-xl p-5 border">
              <h3 className="font-bold text-[#0D2D50] mb-2 text-sm uppercase tracking-wide">Visión</h3>
              <p className="text-sm text-justify leading-relaxed">
                Ser una institución cohesionada, fortalecida, moderna y eficaz que responda a los desafíos
                del desarrollo cultural sostenible a través de la participación de todos los sectores con
                iniciativas innovadoras y creativas.
              </p>
            </div>
          </div>
          <div className="mt-4 bg-[#0D2D50]/5 rounded-xl p-5 border">
            <h3 className="font-bold text-[#0D2D50] mb-3 text-sm uppercase tracking-wide">Valores</h3>
            <div className="flex flex-wrap gap-2">
              {['Transparencia','Compromiso','Respeto','Ética','Calidad en el servicio','Resiliencia','Innovación'].map(v => (
                <span key={v} className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-medium">{v}</span>
              ))}
            </div>
          </div>
        </section>

        {/* ══ 3. EJES ESTRATÉGICOS ══ */}
        <section>
          <SectionTitle number="3" title="Ejes Estratégicos" />
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-[#0D2D50] text-white">
                <tr>
                  <th className="px-4 py-3 font-semibold border-b">Ejes Estratégicos</th>
                  <th className="px-4 py-3 font-semibold border-b">Objetivos Estratégicos</th>
                </tr>
              </thead>
              <tbody className="divide-y bg-white text-slate-800">
                <tr>
                  <td className="px-4 py-3 font-medium align-top w-2/5">
                    1. Optimización de la Gestión Operativa y Administrativa en el Ministerio de Cultura y sus dependencias
                  </td>
                  <td className="px-4 py-3 align-top space-y-2">
                    <p>1.1 Asegurar una asignación presupuestaria adecuada para proyectos y procesos culturales estratégicos.</p>
                    <p>1.2 Diseñar e implementar un sistema de gestión eficiente para agilizar procesos internos en las instituciones.</p>
                    <p>1.3 Centralizar las estadísticas institucionales a través de plataformas tecnológicas modernas y accesibles.</p>
                  </td>
                </tr>
                <tr className="bg-slate-50">
                  <td className="px-4 py-3 font-medium align-top">
                    2. Promoción y Valoración de la Cultura Nacional
                  </td>
                  <td className="px-4 py-3 align-top space-y-2">
                    <p>2.1 Fomentar la integración del arte, el patrimonio y las manifestaciones culturales en las políticas y programas educativos, turísticos y de desarrollo social.</p>
                    <p>2.2 Crear estrategias para asegurar el acceso equitativo a actividades, espacios y eventos culturales en todo el país y a nivel internacional.</p>
                    <p>2.3 Promover y fomentar el consumo de bienes y servicios culturales nacionales frente a la globalización mediante incentivos a la creación artística dominicana.</p>
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium align-top">
                    3. Profesionalización y Desarrollo de las Industrias Culturales
                  </td>
                  <td className="px-4 py-3 align-top space-y-2">
                    <p>3.1 Establecer programas de promoción y diversificación de la oferta cultural a través de formación y capacitación continua para el acceso a nuevos mercados y públicos.</p>
                    <p>3.2 Diseñar programas de incentivo y acceso a financiamiento que apoyen el desarrollo de las industrias creativas y culturales.</p>
                    <p>3.3 Implementar mecanismos de protección laboral y económica para los artistas dominicanos.</p>
                  </td>
                </tr>
                <tr className="bg-slate-50">
                  <td className="px-4 py-3 font-medium align-top">
                    4. Generación de Conocimiento y Fortalecimiento del Análisis Cultural
                  </td>
                  <td className="px-4 py-3 align-top space-y-2">
                    <p>4.1 Crear un sistema nacional de estadísticas culturales que centralice la información del sector.</p>
                    <p>4.2 Fortalecer capacidades en metodologías de investigación cultural mediante alianzas con universidades y centros académicos.</p>
                    <p>4.3 Regular y promover acuerdos de co-propiedad en investigaciones del sector cultural realizadas por universidades y centros privados.</p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ══ 4. METODOLOGÍA ══ */}
        <section>
          <SectionTitle number="4" title="Aspectos Metodológicos" />
          <div className="bg-slate-50 rounded-xl border p-5 space-y-3 text-sm text-justify">
            <p>
              Para evaluar el período, la Dirección de Planificación y Desarrollo solicitó a todas las áreas
              responsables sus reportes de ejecución de actividades. Para garantizar una medición objetiva y evitar que 
              proyectos con grandes volúmenes de metas distorsionen el promedio global, el cálculo de ejecución se rige por un método de <strong>Promedio de Porcentajes Individuales</strong>, ejecutado en tres niveles:
            </p>
            <div className="bg-white/50 p-4 rounded-lg border border-slate-200 space-y-3">
              <p>
                <strong>1. Nivel de Meta:</strong> Se calcula el cumplimiento de cada sub-producto de forma individual (ejecutado/programado), aplicando un tope del 100% para evitar que sobre-ejecuciones en una meta compensen artificialmente la inactividad en otra.
              </p>
              <p>
                <strong>2. Nivel de Proyecto:</strong> El avance de cada proyecto se obtiene promediando los porcentajes alcanzados por sus respectivos sub-productos activos.
              </p>
              <p>
                <strong>3. Nivel Institucional:</strong> La cifra final de cumplimiento es el resultado de promediar el avance de todos los proyectos institucionales vigentes.
              </p>
            </div>
            <p>
              Este método asegura que cada proyecto tenga un peso equivalente en la evaluación final, proporcionando una visión fiel del progreso de la gestión institucional. Los resultados se clasifican cualitativamente utilizando la siguiente <strong>Tabla de Semaforización</strong>:
            </p>
            <div className="flex justify-center mt-2">
              <table className="text-xs border rounded-lg overflow-hidden">
                <caption className="text-xs font-semibold mb-1">Tabla de Semaforización</caption>
                <thead>
                  <tr className="bg-[#0D2D50] text-white">
                    <th className="px-6 py-2">Rango</th>
                    <th className="px-6 py-2">Nivel</th>
                    <th className="px-6 py-2">Color</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td className="px-6 py-1.5 border">85% – 100%</td><td className="px-6 py-1.5 border">Alto</td><td className="px-6 py-1.5 border"><div className="w-6 h-4 rounded bg-emerald-500 mx-auto" /></td></tr>
                  <tr><td className="px-6 py-1.5 border">60% – 84%</td><td className="px-6 py-1.5 border">Medio</td><td className="px-6 py-1.5 border"><div className="w-6 h-4 rounded bg-amber-400 mx-auto" /></td></tr>
                  <tr><td className="px-6 py-1.5 border">0% – 59%</td><td className="px-6 py-1.5 border">Bajo</td><td className="px-6 py-1.5 border"><div className="w-6 h-4 rounded bg-red-500 mx-auto" /></td></tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              N/A indica que no hubo programación de metas para ese sub-producto en el período correspondiente.
            </p>
          </div>
        </section>

        {/* ══ 5. CUMPLIMIENTO POR TIPO DE ÁREA ══ */}
        {[
          { label: '5.1 Resumen General de Ejecución', comp: {
            highP: missionCompliance.highP + transversalCompliance.highP,
            medP: missionCompliance.medP + transversalCompliance.medP,
            lowP: missionCompliance.lowP + transversalCompliance.lowP,
            highNP: missionCompliance.highNP + transversalCompliance.highNP,
            totalP: missionCompliance.totalP + transversalCompliance.totalP,
            totalNP: missionCompliance.totalNP + transversalCompliance.totalNP,
            total: missionCompliance.total + transversalCompliance.total,
          }, isOverview: true },
          { label: '5.2 Áreas Misionales', comp: missionCompliance, isOverview: false },
          { label: '5.3 Áreas Transversales', comp: transversalCompliance, isOverview: false },
        ].map(({ label, comp, isOverview }) => {
          const chartData = [
            { name: 'Alto', value: comp.total > 0 ? ((comp.highP + comp.highNP) / comp.total) * 100 : 0 },
            { name: 'Medio', value: comp.total > 0 ? (comp.medP / comp.total) * 100 : 0 },
            { name: 'Bajo', value: comp.total > 0 ? (comp.lowP / comp.total) * 100 : 0 },
          ];
          return (
            <section key={label}>
              <SectionTitle number="5" title={label} />
              <div className="text-sm text-justify bg-slate-50 rounded-xl border p-4 mb-4 space-y-2">
                <p>
                  Durante {periodLabel.toLowerCase()}, {isOverview ? 'la institución en general registró' : 'estas áreas registraron'}{' '}
                  <strong>{comp.totalP}</strong> metas programadas y{' '}
                  <strong>{comp.totalNP}</strong> metas adicionales no previstas. Del total de{' '}
                  <strong>{comp.total}</strong> metas:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Alto cumplimiento (≥85%):</strong> {comp.highP + comp.highNP} meta(s) — {comp.total > 0 ? (((comp.highP + comp.highNP) / comp.total) * 100).toFixed(1) : 0}%</li>
                  <li><strong>Cumplimiento medio (60–84%):</strong> {comp.medP} meta(s) — {comp.total > 0 ? ((comp.medP / comp.total) * 100).toFixed(1) : 0}%</li>
                  <li><strong>Bajo cumplimiento (&lt;60%):</strong> {comp.lowP} meta(s) — {comp.total > 0 ? ((comp.lowP / comp.total) * 100).toFixed(1) : 0}%</li>
                </ul>
              </div>
              <div className="grid md:grid-cols-2 gap-6 items-start">
                <div>
                  <p className="text-xs font-semibold text-center text-muted-foreground mb-2">% Metas por nivel de cumplimiento</p>
                  <ComplianceChart data={chartData} />
                </div>
                <ComplianceTable
                  high={comp.highP} medium={comp.medP} low={comp.lowP}
                  highNP={comp.highNP} totalP={comp.totalP} totalNP={comp.totalNP}
                />
              </div>
              {isOverview && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 mt-6 mb-8">
                  <h3 className="text-sm font-bold text-[#0D2D50] border-b pb-2 mb-3">Resumen de Ejecución (Interpretación Técnica)</h3>
                  
                  <p className="text-sm text-slate-700 mb-3 text-justify">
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
                  
                  <p className="text-sm text-slate-700 mb-3 text-justify">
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
                  
                  <p className="text-sm text-slate-700 text-justify">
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
            </section>
          );
        })}

        {/* ══ 6. DESEMPEÑO POR ÁREA ══ */}
        <section>
          <SectionTitle number="6" title="Desempeño por Área" />
          {[
            { title: '6.1 Áreas Misionales', names: MISSION_AREAS },
            { title: '6.2 Áreas Transversales', names: transversalAreaNames },
          ].map(({ title, names }) => (
            <div key={title} className="mb-6">
              <h3 className="font-semibold text-base mb-3 text-[#0D2D50]">{title}</h3>
              <div className="rounded-xl border overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#0D2D50] text-white text-xs">
                      <th className="text-left px-4 py-3">Área</th>
                      <th className="text-center px-4 py-3 w-40">% Ejecución</th>
                      <th className="text-center px-4 py-3 w-32">Desempeño</th>
                    </tr>
                  </thead>
                  <tbody>
                    {names.map(name => {
                      const perf = areaPerformance(name, quarter);
                      const { level, color, bg } = performanceLevel(perf);
                      return (
                        <tr key={name} className="border-t hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 font-medium">{name}</td>
                          <td className="px-4 py-3 text-center">
                            {perf !== null ? (
                              <div className="space-y-1">
                                <div className="text-sm font-semibold">{perf.toFixed(2)}%</div>
                                <ProgressBar value={perf} />
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-xs">N/A</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={cn('inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold', bg, color)}>
                              {level}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
          <p className="text-xs text-muted-foreground mt-2 italic">
            N/A indica que no hubo programación de metas en el período seleccionado.
          </p>
        </section>

        {/* ══ 7. MATRIZ DE ACTIVIDADES ══ */}
        <section>
          <SectionTitle number="7" title="Matrices de Actividades por Área" />
          
          {[
            { title: '7.1 Áreas Misionales', names: MISSION_AREAS },
            { title: '7.2 Áreas Transversales', names: transversalAreaNames },
          ].map(({ title, names }) => (
            <div key={title} className="mb-8 last:mb-0">
              <h3 className="font-bold text-[#0D2D50] mb-4 flex items-center gap-2">
                <span className="w-1.5 h-6 bg-[#0D2D50] rounded-full inline-block" />
                {title}
              </h3>
              
              <div className="space-y-6">
                {names.map(areaName => {
                  const areaProjects = isAnnual
                    ? projectProgress.filter(p => p.area === areaName)
                    : quarterProgress.filter(p => p.area === areaName);

                  if (areaProjects.length === 0) return null;
                  
                  const isExpanded = expandedAreas[areaName] ?? false;
                  
                  // Summary text logic
                  const article = getArticle(areaName);
                  const areaTitle = `${article} ${areaName}`.trim();
                  const totalProducts = areaProjects.length;
                  const perf = areaPerformance(areaName, quarter);
                  
                  let summaryText = "";
                  if (isAnnual) {
                    summaryText = `${areaTitle} posee un total de ${totalProducts} ${totalProducts === 1 ? 'producto institucional' : 'productos institucionales'}.`;
                    if (perf !== null) {
                      summaryText += ` Para el año evaluado, logró un cumplimiento general de ${perf.toFixed(2)}%.`;
                    }
                  } else {
                    const subs = areaProjects.flatMap(p => (p as any).spData || []);
                    const programmedGoalsCount = subs.filter((d: any) => d.programmed > 0).length;
                    const nonProgrammedWithExecCount = subs.filter((d: any) => d.programmed === 0 && d.executed > 0).length;
                    
                    summaryText = `${areaTitle} posee un total de ${totalProducts} ${totalProducts === 1 ? 'producto institucional' : 'productos institucionales'}.`;
                    
                    if (programmedGoalsCount > 0) {
                      summaryText += ` Para el trimestre evaluado, se programaron ${programmedGoalsCount} ${programmedGoalsCount === 1 ? 'meta específica' : 'metas específicas'}, logrando un cumplimiento general de ${perf?.toFixed(2)}%.`;
                    } else {
                      summaryText += ` Para el trimestre evaluado, no se reportaron metas programadas.`;
                    }
                    
                    if (nonProgrammedWithExecCount > 0) {
                      summaryText += ` Adicionalmente, se destaca la ejecución de ${nonProgrammedWithExecCount} ${nonProgrammedWithExecCount === 1 ? 'meta no prevista' : 'metas no previstas'}, demostrando iniciativa en la gestión.`;
                    }
                  }

                  // Identify underperforming projects (execution < 79% when something was programmed)
                  const underperformingProjects: { projName: string; spName: string; pct: number | null; key: string }[] = [];
                  areaProjects.forEach((proj: any) => {
                    const sps = isAnnual ? proj.spProgress : proj.spData;
                    sps?.forEach((sp: any) => {
                      if (isAnnual) {
                        if (sp.annualGoal > 0 && sp.progress < 79) {
                          underperformingProjects.push({
                            projName: proj.name, spName: sp.name || 'N/A',
                            pct: sp.progress, key: `${proj.id}-${sp.id}`,
                          });
                        }
                      } else {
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
                    <div key={areaName} className="border rounded-xl overflow-hidden bg-white shadow-sm">
                      <button
                        className="w-full flex items-center justify-between px-5 py-3 bg-slate-50 hover:bg-slate-100 transition-colors no-print"
                        onClick={() => setExpandedAreas(prev => ({ ...prev, [areaName]: !prev[areaName] }))}
                      >
                        <span className="font-semibold text-sm text-left text-[#0D2D50]">{areaName}</span>
                        {isExpanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                      </button>

                      {/* Always visible in print */}
                      <div className={cn('print:block', isExpanded ? 'block' : 'hidden')}>
                        <div className="px-5 py-4 border-t">
                          <h4 className="font-bold text-sm text-[#0D2D50] mb-2">{areaName}</h4>
                          <p className="text-xs text-justify leading-relaxed text-slate-600 mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
                            {summaryText}
                          </p>
                          
                          <div className="overflow-hidden border rounded-lg">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="bg-[#0D2D50] text-white">
                                  <th className="text-left px-3 py-2.5 w-1/3">Proyecto / Producto Institucional</th>
                                  <th className="text-left px-3 py-2.5">Sub-producto</th>
                                  {!isAnnual && <th className="text-center px-3 py-2.5 w-20">Prog.</th>}
                                  {!isAnnual && <th className="text-center px-3 py-2.5 w-20">Ejec.</th>}
                                  {isAnnual && <th className="text-center px-3 py-2.5 w-20">Meta Anual</th>}
                                  <th className="text-center px-3 py-2.5 w-24">% Ejecución</th>
                                  <th className="text-center px-3 py-2.5 w-28">Estado</th>
                                </tr>
                              </thead>
                              <tbody>
                                {areaProjects.map((proj: any) => {
                                  const sps = isAnnual ? proj.spProgress : proj.spData;
                                  return sps?.map((sp: any, si: number) => (
                                    <tr key={`${proj.id}-${sp.id}`} className={cn('border-t', si === 0 ? 'bg-white' : 'bg-slate-50/50')}>
                                      {si === 0 && (
                                        <td className="px-3 py-2.5 font-medium align-top" rowSpan={sps.length}>
                                          {proj.name}
                                        </td>
                                      )}
                                      <td className="px-3 py-2.5 text-slate-600">{sp.name || 'N/A'}</td>
                                      {!isAnnual && <td className="px-3 py-2.5 text-center font-medium">{sp.programmed ?? 'N/A'}</td>}
                                      {!isAnnual && <td className="px-3 py-2.5 text-center font-medium">{sp.executed ?? 'N/A'}</td>}
                                      {isAnnual && <td className="px-3 py-2.5 text-center font-medium">{sp.annualGoal > 0 ? sp.annualGoal : 'N/A'}</td>}
                                      <td className="px-3 py-2.5 text-center">
                                        <span className="font-bold text-[#0D2D50]">
                                          {isAnnual
                                            ? sp.annualGoal > 0 ? `${sp.progress.toFixed(1)}%` : 'N/A'
                                            : sp.pct !== null ? `${sp.pct.toFixed(1)}%` : 'N/A'}
                                        </span>
                                      </td>
                                      <td className="px-3 py-2.5 text-center">
                                        <Badge variant="outline" className={cn('text-[10px] px-2 font-semibold', STATUS_COLORS[sp.status] || '')}>
                                          {sp.status}
                                        </Badge>
                                      </td>
                                    </tr>
                                  ));
                                })}
                              </tbody>
                            </table>
                          </div>

                          {/* ── Justificaciones para proyectos con ejecución < 79% ── */}
                          {underperformingProjects.length > 0 && (
                            <div className="mt-4 p-3 border border-dashed border-slate-300 bg-yellow-50 rounded-lg">
                              <h5 className="text-xs font-bold text-red-800 mb-2 pb-1 border-b border-red-200">Justificación de Proyectos con Baja Ejecución</h5>
                              {underperformingProjects.map(({ projName, spName, pct, key }) => (
                                <div key={key} className="mb-3 last:mb-0">
                                  <div className="mb-1 text-xs text-slate-800 flex gap-1">
                                    <span>•</span>
                                    <span>
                                      Justificación del subproducto <strong>{spName}</strong>, del proyecto <strong>{projName}</strong>, el cual tuvo una ejecución baja o en cero ({(pct ?? 0).toFixed(1)}%).
                                    </span>
                                  </div>
                                  <textarea
                                    className="w-full text-xs p-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                    placeholder="Escriba la justificación para este proyecto..."
                                    value={justifications[key] || ''}
                                    onChange={(e) => updateJustification(key, e.target.value)}
                                    rows={2}
                                  />
                                </div>
                              ))}
                            </div>
                          )}

                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
