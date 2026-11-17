'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Download,
  FileSpreadsheet,
  FileText,
  FilterX,
  Printer,
  Search,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { generateWordDocumentAction } from '@/app/actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import {
  getAreas,
  getPoaMonitoringData,
  getPoaReportJustifications,
  getProjects,
  getRequests,
  savePoaReportJustifications,
} from '@/lib/data';
import { POA_STATUS_BADGE_CLASSES } from '@/lib/poa-calculations';
import {
  buildAreaSummaryText,
  buildMonitoringMap2026,
  buildReportWordHtml,
  computeReport2026Data,
  formatCurrencyDop,
  getPerformanceLevel,
  INSTITUTIONAL_VALUES,
  QUARTER_LABELS_SHORT,
  REPORT_YEAR,
  resolveJustificationText,
  STRATEGIC_AXES_DATA,
  type ComplianceStats,
  type ReportQuarter,
  type ReportTabId,
} from '@/lib/poa-report-2026';
import type { AreaDetails, BudgetRequest, PoaMonitoringData, Project } from '@/lib/types';
import { cn } from '@/lib/utils';

type MatrixFilter = 'all' | 'high' | 'medium' | 'low' | 'under79';

function barColor(level: string) {
  if (level === 'Alto') return '#16a34a';
  if (level === 'Medio') return '#ca8a04';
  return '#dc2626';
}

function ProgressBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.min((value / max) * 100, 100);
  const color = pct >= 85 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-400' : 'bg-red-500';
  return (
    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
      <div className={cn('h-2 rounded-full transition-all', color)} style={{ width: `${pct}%` }} />
    </div>
  );
}

function SectionTitle({ number, title }: { number: string; title: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-4 mt-8 first:mt-0">
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0D2D50] text-white text-sm font-bold shrink-0">
        {number}
      </div>
      <h2 className="text-lg font-bold text-[#0D2D50] dark:text-sky-300">{title}</h2>
    </div>
  );
}

function KpiCard({ value, label, sub }: { value: string | number; label: string; sub?: string }) {
  return (
    <div className="border border-border rounded-xl p-4 text-center bg-card shadow-sm">
      <div className="text-2xl sm:text-3xl font-bold text-[#0D2D50] dark:text-sky-300 tabular-nums">
        {value}
      </div>
      <div className="text-xs text-muted-foreground mt-1 font-medium">{label}</div>
      {sub && <div className="text-[11px] text-muted-foreground/80 mt-0.5">{sub}</div>}
    </div>
  );
}

function ComplianceChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={205}>
      <BarChart data={data} barSize={60} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" strokeOpacity={0.12} />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'currentColor' }} />
        <YAxis tickFormatter={(v) => `${v}%`} domain={[0, 100]} tick={{ fontSize: 11, fill: 'currentColor' }} />
        <Tooltip
          formatter={(v: number) => [`${v.toFixed(1)}%`, 'Porcentaje']}
          contentStyle={{
            borderRadius: '8px',
            fontSize: '12px',
          }}
        />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={barColor(entry.name)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function ComplianceTable({ comp }: { comp: ComplianceStats }) {
  const { highP, medP, lowP, highNP, totalP, totalNP, total } = comp;
  return (
    <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
      <thead>
        <tr className="bg-[#0D2D50] text-white text-xs">
          <th className="p-2.5 text-left">Rango</th>
          <th className="p-2.5 text-center">Prog.</th>
          <th className="p-2.5 text-center">No prog.</th>
          <th className="p-2.5 text-center">Total</th>
          <th className="p-2.5 text-center">%</th>
        </tr>
      </thead>
      <tbody className="text-xs">
        <tr className="bg-emerald-50/80 dark:bg-emerald-950/35 border-t border-border">
          <td className="p-2.5 font-medium text-foreground">85% – 100% (Alto)</td>
          <td className="p-2.5 text-center tabular-nums">{highP}</td>
          <td className="p-2.5 text-center tabular-nums">{highNP}</td>
          <td className="p-2.5 text-center font-semibold tabular-nums">{highP + highNP}</td>
          <td className="p-2.5 text-center font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
            {total > 0 ? `${(((highP + highNP) / total) * 100).toFixed(1)}%` : 'N/A'}
          </td>
        </tr>
        <tr className="bg-amber-50/80 dark:bg-amber-950/35 border-t border-border">
          <td className="p-2.5 font-medium text-foreground">60% – 84% (Medio)</td>
          <td className="p-2.5 text-center tabular-nums">{medP}</td>
          <td className="p-2.5 text-center tabular-nums">0</td>
          <td className="p-2.5 text-center font-semibold tabular-nums">{medP}</td>
          <td className="p-2.5 text-center font-bold text-amber-700 dark:text-amber-300 tabular-nums">
            {total > 0 ? `${((medP / total) * 100).toFixed(1)}%` : 'N/A'}
          </td>
        </tr>
        <tr className="bg-red-50/80 dark:bg-red-950/35 border-t border-border">
          <td className="p-2.5 font-medium text-foreground">0% – 59% (Bajo)</td>
          <td className="p-2.5 text-center tabular-nums">{lowP}</td>
          <td className="p-2.5 text-center tabular-nums">0</td>
          <td className="p-2.5 text-center font-semibold tabular-nums">{lowP}</td>
          <td className="p-2.5 text-center font-bold text-red-700 dark:text-red-300 tabular-nums">
            {total > 0 ? `${((lowP / total) * 100).toFixed(1)}%` : 'N/A'}
          </td>
        </tr>
        <tr className="bg-muted font-semibold text-xs border-t border-border">
          <td className="p-2.5">TOTALES</td>
          <td className="p-2.5 text-center tabular-nums">{totalP}</td>
          <td className="p-2.5 text-center tabular-nums">{totalNP}</td>
          <td className="p-2.5 text-center tabular-nums">{total}</td>
          <td className="p-2.5 text-center tabular-nums">{total > 0 ? '100%' : 'N/A'}</td>
        </tr>
      </tbody>
    </table>
  );
}

function PoaReport2026Content() {
  const searchParams = useSearchParams();
  const initialTabParam = searchParams.get('tab');
  const initialTab: ReportTabId =
    initialTabParam === '1' ||
    initialTabParam === '2' ||
    initialTabParam === '3' ||
    initialTabParam === '4' ||
    initialTabParam === 'general'
      ? initialTabParam
      : '1';

  const [activeTab, setActiveTab] = useState<ReportTabId>(initialTab);
  const [projects, setProjects] = useState<Project[]>([]);
  const [areas, setAreas] = useState<AreaDetails[]>([]);
  const [requests, setRequests] = useState<BudgetRequest[]>([]);
  const [monitoringRecords, setMonitoringRecords] = useState<PoaMonitoringData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedAreas, setExpandedAreas] = useState<Record<string, boolean>>({});
  const [justifications, setJustifications] = useState<Record<string, string>>({});
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [isExportingWord, setIsExportingWord] = useState(false);

  const [matrixSearch, setMatrixSearch] = useState('');
  const [matrixFilter, setMatrixFilter] = useState<MatrixFilter>('all');

  const { toast } = useToast();
  const pendingSaveRef = useRef<Record<string, string>>({});
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flushJustifications = useCallback(async () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const pending = { ...pendingSaveRef.current };
    pendingSaveRef.current = {};
    if (Object.keys(pending).length === 0) return;

    setSaveState('saving');
    try {
      await savePoaReportJustifications(REPORT_YEAR, pending);
      setSaveState('saved');
    } catch {
      setSaveState('idle');
      toast({
        variant: 'destructive',
        title: 'No se pudo sincronizar la justificación',
        description: 'Se conservó una copia local. Verifique su conexión.',
      });
    }
  }, [toast]);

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
          // Ignore invalid local JSON
        }

        const mergedJustifications = {
          ...localJustifications,
          ...remoteJustifications,
        };
        setJustifications(mergedJustifications);
        try {
          localStorage.setItem('justifications_2026', JSON.stringify(mergedJustifications));
        } catch {
          // Ignore storage quota errors
        }
      } finally {
        setIsLoading(false);
      }
    }
    void fetchData();
  }, []);

  const monitoringData = useMemo(
    () => buildMonitoringMap2026(projects, monitoringRecords, REPORT_YEAR),
    [projects, monitoringRecords]
  );

  const reportData = useMemo(
    () => computeReport2026Data(projects, areas, monitoringData, activeTab, requests, REPORT_YEAR),
    [projects, areas, monitoringData, activeTab, requests]
  );

  const updateJustification = (key: string, text: string) => {
    setJustifications((prev) => {
      const next = { ...prev, [key]: text };
      try {
        localStorage.setItem('justifications_2026', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });

    pendingSaveRef.current[key] = text;
    setSaveState('saving');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      void flushJustifications();
    }, 600);
  };

  const visibleAreaNames = useMemo(() => {
    const q = matrixSearch.trim().toLowerCase();
    const allAreas = [...reportData.missionAreaNames, ...reportData.transversalAreaNames];

    return allAreas.filter((areaName) => {
      const areaProjects = reportData.projectRows.filter((p) => p.area === areaName);
      if (areaProjects.length === 0) return false;

      const perf = reportData.areaPerformanceMap[areaName]?.perf ?? null;
      const under = reportData.underperformersByArea[areaName] || [];

      if (matrixFilter === 'high' && (perf === null || perf < 85)) return false;
      if (matrixFilter === 'medium' && (perf === null || perf < 60 || perf >= 85)) return false;
      if (matrixFilter === 'low' && (perf === null || perf >= 60)) return false;
      if (matrixFilter === 'under79' && under.length === 0) return false;

      if (!q) return true;
      if (areaName.toLowerCase().includes(q)) return true;
      return areaProjects.some(
        (proj) =>
          proj.name.toLowerCase().includes(q) ||
          proj.subProducts.some((sp) => (sp.name || '').toLowerCase().includes(q))
      );
    });
  }, [reportData, matrixSearch, matrixFilter]);

  const visibleAreaSet = useMemo(() => new Set(visibleAreaNames), [visibleAreaNames]);

  const allVisibleExpanded =
    visibleAreaNames.length > 0 && visibleAreaNames.every((name) => Boolean(expandedAreas[name]));

  const toggleExpandAllAreas = () => {
    if (allVisibleExpanded) {
      setExpandedAreas({});
    } else {
      const next: Record<string, boolean> = {};
      visibleAreaNames.forEach((name) => {
        next[name] = true;
      });
      setExpandedAreas(next);
    }
  };

  const handleExportExcel = async () => {
    try {
      const XLSX = await import('xlsx');
      const wb = XLSX.utils.book_new();

      const summarySheetData = [
        ['Informe de Monitoreo POA', REPORT_YEAR],
        ['Período', reportData.periodLabel],
        [],
        ['Indicador', 'Valor'],
        ['Proyectos Totales', reportData.summaryKpis.total],
        ['Proyectos Completados', reportData.summaryKpis.completed],
        ['Proyectos En Ejecución', reportData.summaryKpis.inProgress],
        ['Proyectos Planificados', reportData.summaryKpis.planned],
        ['Proyectos Sin Ejecución', reportData.summaryKpis.noProgress],
        ['Proyectos Cancelados / Pospuestos', reportData.summaryKpis.canceled + reportData.summaryKpis.postponed],
        ['Ejecución General (%)', Number(reportData.summaryKpis.quarterlyExecution.toFixed(2))],
        ['Metas Programadas', reportData.overallCompliance.totalP],
        ['Metas No Previstas Ejecutadas', reportData.overallCompliance.totalNP],
        ['Presupuesto Asignado 2026 (DOP)', reportData.budgetCrossRef.totalAssigned],
        ['Monto Solicitado 2026 (DOP)', reportData.budgetCrossRef.totalRequested],
        ['Monto Aprobado 2026 (DOP)', reportData.budgetCrossRef.totalApproved],
      ];
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summarySheetData), 'Resumen');

      const areaRows = [...reportData.missionAreaNames, ...reportData.transversalAreaNames].map(
        (name) => {
          const perfEntry = reportData.areaPerformanceMap[name];
          const budget = reportData.budgetCrossRef.byArea[name];
          const lvl = getPerformanceLevel(perfEntry?.perf ?? null).level;
          return {
            Área: name,
            Tipo: reportData.missionAreaNames.includes(name) ? 'Misional' : 'Transversal',
            Proyectos: perfEntry?.projectCount ?? 0,
            'Metas Programadas': perfEntry?.programmedGoalsCount ?? 0,
            'No Previstas Ejecutadas': perfEntry?.unprogrammedExecCount ?? 0,
            '% Ejecución Física':
              perfEntry?.perf !== null && perfEntry?.perf !== undefined
                ? Number(perfEntry.perf.toFixed(2))
                : 'N/A',
            Desempeño: lvl,
            'Presupuesto Asignado (DOP)': budget?.assignedBudget ?? 0,
            'Solicitado (DOP)': budget?.requestedAmount ?? 0,
            'Aprobado (DOP)': budget?.approvedAmount ?? 0,
            '% Ejecución Financiera':
              budget?.financialPct !== null && budget?.financialPct !== undefined
                ? Number(budget.financialPct.toFixed(2))
                : 'N/A',
          };
        }
      );
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(areaRows), 'Desempeño Áreas');

      const quarterRows = reportData.quarterlyEvolution.map((q) => ({
        Trimestre: QUARTER_LABELS_SHORT[q.quarter],
        'Proyectos con Actividad': q.activeProjects,
        Completados: q.completedProjects,
        'En Ejecución': q.inProgressProjects,
        'Metas Programadas': q.programmedGoals,
        'Metas No Previstas': q.unprogrammedGoals,
        '% Ejecución General': Number(q.executionPct.toFixed(2)),
        'Alto (≥85%)': q.highCount,
        'Medio (60-84%)': q.medCount,
        'Bajo (<60%)': q.lowCount,
      }));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(quarterRows), 'Comparativa T1-T4');

      const matrixRows: Record<string, string | number>[] = [];
      reportData.projectRows.forEach((proj) => {
        proj.subProducts.forEach((sp) => {
          const just = resolveJustificationText(justifications, activeTab, proj.id, sp.id);
          matrixRows.push({
            Área: proj.area,
            Proyecto: proj.name,
            'Sub-producto': sp.name || 'N/A',
            'Unidad de Medida': sp.unitOfMeasure || 'N/A',
            'Meta Anual': sp.annualGoal > 0 ? sp.annualGoal : 'N/A',
            Programado: sp.programmed,
            Ejecutado: sp.executed,
            '% Ejecución':
              reportData.isAnnual
                ? sp.annualGoal > 0
                  ? Number(sp.progress.toFixed(1))
                  : 'N/A'
                : sp.pct !== null
                  ? Number(sp.pct.toFixed(1))
                  : 'N/A',
            Estado: sp.status,
            Justificación: just,
          });
        });
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(matrixRows), 'Matriz Actividades');

      const suffix = activeTab === 'general' ? 'General' : `T${activeTab}`;
      XLSX.writeFile(wb, `Informe_POA_${REPORT_YEAR}_${suffix}.xlsx`);

      toast({
        title: 'Archivo Excel generado',
        description: `Se descargó Informe_POA_${REPORT_YEAR}_${suffix}.xlsx.`,
      });
    } catch {
      toast({
        variant: 'destructive',
        title: 'Error al exportar Excel',
        description: 'No se pudo generar el archivo de hoja de cálculo.',
      });
    }
  };

  const handleExportWord = async () => {
    setIsExportingWord(true);
    try {
      const htmlContent = buildReportWordHtml(reportData, justifications, REPORT_YEAR);
      const styles = `
        body { font-family: Calibri, Arial, sans-serif; font-size: 10pt; color: #1e293b; }
        h1 { color: #0D2D50; font-size: 18pt; }
        h2 { color: #0D2D50; font-size: 13pt; border-bottom: 1px solid #0D2D50; margin-top: 18px; }
        h3 { color: #0D2D50; font-size: 11pt; margin-top: 12px; }
        h4 { color: #0D2D50; font-size: 10.5pt; margin-top: 10px; }
        table { width: 100%; border-collapse: collapse; margin: 8px 0 14px; font-size: 9pt; }
        th { background-color: #0D2D50; color: #ffffff; padding: 6px; border: 1px solid #cbd5e1; text-align: left; }
        td { padding: 5px 6px; border: 1px solid #cbd5e1; }
      `;
      const result = await generateWordDocumentAction(htmlContent, styles);
      if (!result.success || !result.data) {
        throw new Error(result.error || 'Error generando documento Word');
      }

      const byteCharacters = atob(result.data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const blob = new Blob([new Uint8Array(byteNumbers)], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const suffix = activeTab === 'general' ? 'General' : `T${activeTab}`;
      link.href = url;
      link.download = `Informe_POA_${REPORT_YEAR}_${suffix}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: 'Documento Word generado',
        description: `Se descargó Informe_POA_${REPORT_YEAR}_${suffix}.docx.`,
      });
    } catch {
      toast({
        variant: 'destructive',
        title: 'Error al exportar Word',
        description: 'No se pudo generar el documento Word en este momento.',
      });
    } finally {
      setIsExportingWord(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <Skeleton className="h-10 w-80" />
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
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

  const printHref = `/poa-monitoring/report-2026/print?quarter=${activeTab}&autoprint=1`;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* ── Top bar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0D2D50] dark:text-sky-300">
            Informe de Monitoreo POA {REPORT_YEAR}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Ministerio de Cultura · Dirección de Planificación y Desarrollo
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button asChild variant="outline" size="sm">
            <Link href={printHref}>
              <Printer className="mr-2 h-4 w-4" /> Imprimir / PDF
            </Link>
          </Button>
          <Button onClick={handleExportExcel} variant="outline" size="sm">
            <FileSpreadsheet className="mr-2 h-4 w-4" /> Excel
          </Button>
          <Button onClick={handleExportWord} variant="outline" size="sm" disabled={isExportingWord}>
            {isExportingWord ? (
              <Download className="mr-2 h-4 w-4 animate-bounce" />
            ) : (
              <FileText className="mr-2 h-4 w-4" />
            )}
            {isExportingWord ? 'Generando...' : 'Word'}
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/poa-monitoring">
              <ArrowLeft className="mr-2 h-4 w-4" /> Volver
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/poa-monitoring/report">Ver Informe 2025</Link>
          </Button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <Tabs
        value={activeTab}
        className="w-full no-print"
        onValueChange={(v) => setActiveTab(v as ReportTabId)}
      >
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="1">T1 Ene–Mar</TabsTrigger>
          <TabsTrigger value="2">T2 Abr–Jun</TabsTrigger>
          <TabsTrigger value="3">T3 Jul–Sep</TabsTrigger>
          <TabsTrigger value="4">T4 Oct–Dic</TabsTrigger>
          <TabsTrigger value="general">Informe General</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* ══════════════════════════════════════════════════════════════════
          REPORT CONTENT
      ══════════════════════════════════════════════════════════════════ */}
      <div id="report-2026-content" className="space-y-10">
        {/* ── Period header ── */}
        <div className="flex items-center gap-3 no-print">
          <div className="h-1 flex-1 bg-gradient-to-r from-[#0D2D50] dark:from-sky-400 to-transparent rounded" />
          <span className="text-sm font-semibold text-[#0D2D50] dark:text-sky-300 uppercase tracking-wide">
            {periodLabel}
          </span>
          <div className="h-1 flex-1 bg-gradient-to-l from-[#0D2D50] dark:from-sky-400 to-transparent rounded" />
        </div>

        {/* ══ 1. RESUMEN EJECUTIVO ══ */}
        <section>
          <SectionTitle number="1" title="Resumen Ejecutivo" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            <KpiCard value={summaryKpis.total} label="Proyectos" />
            <KpiCard value={summaryKpis.completed} label="Completados" />
            <KpiCard
              value={summaryKpis.inProgress}
              label="En Ejecución"
              sub={summaryKpis.delayed > 0 ? `${summaryKpis.delayed} retrasado(s)` : undefined}
            />
            <KpiCard value={summaryKpis.planned} label="Planificados" />
            <KpiCard
              value={summaryKpis.noProgress}
              label="Sin Ejecución"
              sub={
                summaryKpis.canceled + summaryKpis.postponed > 0
                  ? `${summaryKpis.canceled + summaryKpis.postponed} cancel./posp.`
                  : undefined
              }
            />
            <KpiCard
              value={`${summaryKpis.quarterlyExecution.toFixed(1)}%`}
              label="Ejecución General"
            />
          </div>

          <div className="p-4 sm:p-5 bg-muted/40 rounded-xl border border-border text-sm leading-relaxed space-y-2.5 text-justify">
            <p>
              El presente informe evalúa la ejecución del Plan Operativo Anual (POA) {REPORT_YEAR}{' '}
              del Ministerio de Cultura (MINC) durante <strong>{periodLabel.toLowerCase()}</strong>.
              Las áreas misionales y transversales registraron un total de{' '}
              <strong>{overallCompliance.totalP}</strong> metas programadas activas, con{' '}
              <strong>{overallCompliance.totalNP}</strong> metas adicionales ejecutadas sin
              programación previa.
            </p>
            <p>
              Del total de <strong>{summaryKpis.total}</strong> proyectos institucionales en el POA,{' '}
              <strong>{summaryKpis.completed}</strong> han alcanzado su cumplimiento y{' '}
              <strong>{summaryKpis.inProgress}</strong> se encuentran en proceso de ejecución. La
              ejecución general del período es de{' '}
              <strong>{summaryKpis.quarterlyExecution.toFixed(2)}%</strong>.
            </p>

            {topProducts.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border">
                <p className="font-bold mb-3 text-[#0D2D50] dark:text-sky-300">
                  Productos destacados con ejecución alta (&gt;80%) durante{' '}
                  {periodLabel.toLowerCase()}:
                </p>
                <div className="space-y-2">
                  {topProducts.map((p, i) => (
                    <div
                      key={`${p.projectId}-${p.subProductId}`}
                      className="flex items-start sm:items-center justify-between gap-3 rounded-lg bg-card/80 border border-border/70 px-3 py-2"
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0">
                        <div className="w-6 h-6 rounded-full bg-[#0D2D50] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                          {i + 1}
                        </div>
                        <div className="text-sm min-w-0">
                          <span className="font-semibold text-foreground">{p.projName}</span>
                          <span className="text-muted-foreground mx-2">/</span>
                          <span className="text-muted-foreground">{p.spName}</span>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className="shrink-0 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800 font-bold tabular-nums"
                      >
                        {p.pct.toFixed(1)}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Comparativa Trimestral T1-T4 y Vínculo Presupuestario (en Informe General) ── */}
          {isAnnual && (
            <div className="mt-6 space-y-6">
              <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <h3 className="text-sm font-bold text-[#0D2D50] dark:text-sky-300 mb-1">
                  Evolución Comparativa Trimestral (T1 – T4)
                </h3>
                <p className="text-xs text-muted-foreground mb-4">
                  Progresión trimestral de proyectos con actividad, metas programadas y promedio de
                  cumplimiento institucional.
                </p>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-[#0D2D50] text-white">
                        <th className="px-3 py-2.5 text-left">Trimestre</th>
                        <th className="px-3 py-2.5 text-center">Proy. Activos</th>
                        <th className="px-3 py-2.5 text-center">Completados</th>
                        <th className="px-3 py-2.5 text-center">En Ejecución</th>
                        <th className="px-3 py-2.5 text-center">Metas Prog.</th>
                        <th className="px-3 py-2.5 text-center">No Previstas</th>
                        <th className="px-3 py-2.5 text-center">Alto / Medio / Bajo</th>
                        <th className="px-3 py-2.5 text-center w-36">% Ejecución</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quarterlyEvolution.map((q) => (
                        <tr key={q.quarter} className="border-t border-border hover:bg-muted/30">
                          <td className="px-3 py-2.5 font-semibold">
                            {QUARTER_LABELS_SHORT[q.quarter]}
                          </td>
                          <td className="px-3 py-2.5 text-center tabular-nums">{q.activeProjects}</td>
                          <td className="px-3 py-2.5 text-center tabular-nums">{q.completedProjects}</td>
                          <td className="px-3 py-2.5 text-center tabular-nums">{q.inProgressProjects}</td>
                          <td className="px-3 py-2.5 text-center tabular-nums">{q.programmedGoals}</td>
                          <td className="px-3 py-2.5 text-center tabular-nums">{q.unprogrammedGoals}</td>
                          <td className="px-3 py-2.5 text-center tabular-nums text-muted-foreground">
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                              {q.highCount}
                            </span>{' '}
                            /{' '}
                            <span className="text-amber-600 dark:text-amber-400 font-semibold">
                              {q.medCount}
                            </span>{' '}
                            /{' '}
                            <span className="text-red-600 dark:text-red-400 font-semibold">
                              {q.lowCount}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <div className="space-y-1">
                              <span className="font-bold tabular-nums">
                                {q.executionPct.toFixed(2)}%
                              </span>
                              <ProgressBar value={q.executionPct} />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <h3 className="text-sm font-bold text-[#0D2D50] dark:text-sky-300 mb-1">
                  Cruce de Ejecución Física vs. Presupuesto {REPORT_YEAR}
                </h3>
                <p className="text-xs text-muted-foreground mb-4">
                  Consolidado de montos asignados en el catálogo POA {REPORT_YEAR} frente a
                  solicitudes presupuestarias registradas y aprobadas.
                </p>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <KpiCard
                    value={formatCurrencyDop(budgetCrossRef.totalAssigned)}
                    label="Presupuesto Asignado POA"
                  />
                  <KpiCard
                    value={formatCurrencyDop(budgetCrossRef.totalRequested)}
                    label="Monto Solicitado"
                    sub={`${budgetCrossRef.totalRequestsCount} solicitud(es) activas`}
                  />
                  <KpiCard
                    value={formatCurrencyDop(budgetCrossRef.totalApproved)}
                    label="Monto Aprobado"
                    sub={`${budgetCrossRef.approvedRequestsCount} aprobada(s)`}
                  />
                  <KpiCard
                    value={
                      budgetCrossRef.overallFinancialPct !== null
                        ? `${budgetCrossRef.overallFinancialPct.toFixed(1)}%`
                        : 'N/A'
                    }
                    label="Ejecución Financiera"
                    sub={
                      budgetCrossRef.totalPending > 0
                        ? `${formatCurrencyDop(budgetCrossRef.totalPending)} en trámite`
                        : undefined
                    }
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ══ 2. MARCO INSTITUCIONAL ══ */}
        <section>
          <SectionTitle number="2" title="Marco Institucional" />
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-muted/40 rounded-xl p-5 border border-border">
              <h3 className="font-bold text-[#0D2D50] dark:text-sky-300 mb-2 text-sm uppercase tracking-wide">
                Misión
              </h3>
              <p className="text-sm text-justify leading-relaxed">
                Conducir el Sistema Nacional de Cultura, mediante la formulación y aplicación de
                políticas públicas, de manera eficiente, participativa, inclusiva y diversa,
                salvaguardando el patrimonio cultural, las manifestaciones creativas y los derechos
                culturales.
              </p>
            </div>
            <div className="bg-muted/40 rounded-xl p-5 border border-border">
              <h3 className="font-bold text-[#0D2D50] dark:text-sky-300 mb-2 text-sm uppercase tracking-wide">
                Visión
              </h3>
              <p className="text-sm text-justify leading-relaxed">
                Ser una institución cohesionada, fortalecida, moderna y eficaz que responda a los
                desafíos del desarrollo cultural sostenible a través de la participación de todos
                los sectores con iniciativas innovadoras y creativas.
              </p>
            </div>
          </div>
          <div className="mt-4 bg-[#0D2D50]/5 dark:bg-sky-950/30 rounded-xl p-5 border border-border">
            <h3 className="font-bold text-[#0D2D50] dark:text-sky-300 mb-3 text-sm uppercase tracking-wide">
              Valores
            </h3>
            <div className="flex flex-wrap gap-2">
              {INSTITUTIONAL_VALUES.map((v) => (
                <span
                  key={v}
                  className="px-3 py-1 bg-card border border-border rounded-full text-xs font-medium text-foreground"
                >
                  {v}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ══ 3. EJES ESTRATÉGICOS ══ */}
        <section>
          <SectionTitle number="3" title="Ejes Estratégicos" />
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-[#0D2D50] text-white">
                <tr>
                  <th className="px-4 py-3 font-semibold border-b border-border">
                    Ejes Estratégicos
                  </th>
                  <th className="px-4 py-3 font-semibold border-b border-border">
                    Objetivos Estratégicos
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card text-foreground">
                {STRATEGIC_AXES_DATA.map((item, idx) => (
                  <tr key={item.axis} className={idx % 2 === 1 ? 'bg-muted/30' : ''}>
                    <td className="px-4 py-3 font-medium align-top w-2/5">{item.axis}</td>
                    <td className="px-4 py-3 align-top space-y-2">
                      {item.objectives.map((obj) => (
                        <p key={obj}>{obj}</p>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ══ 4. METODOLOGÍA ══ */}
        <section>
          <SectionTitle number="4" title="Aspectos Metodológicos" />
          <div className="bg-muted/40 rounded-xl border border-border p-5 space-y-3 text-sm text-justify">
            <p>
              Para evaluar el período, la Dirección de Planificación y Desarrollo solicitó a todas
              las áreas responsables sus reportes de ejecución de actividades. Para garantizar una
              medición objetiva y evitar que proyectos con grandes volúmenes de metas distorsionen
              el promedio global, el cálculo de ejecución se rige por un método de{' '}
              <strong>Promedio de Porcentajes Individuales</strong>, ejecutado en tres niveles:
            </p>
            <div className="bg-card/80 p-4 rounded-lg border border-border space-y-3">
              <p>
                <strong>1. Nivel de Meta:</strong> Se calcula el cumplimiento de cada sub-producto
                de forma individual (ejecutado/programado), aplicando un tope del 100% para evitar
                que sobre-ejecuciones en una meta compensen artificialmente la inactividad en otra.
              </p>
              <p>
                <strong>2. Nivel de Proyecto:</strong> El avance de cada proyecto se obtiene
                promediando los porcentajes alcanzados por sus respectivos sub-productos activos
                (excluyendo metas canceladas o pospuestas).
              </p>
              <p>
                <strong>3. Nivel Institucional:</strong> La cifra final de cumplimiento es el
                resultado de promediar el avance de todos los proyectos institucionales vigentes.
              </p>
            </div>
            <p>
              Este método asegura que cada proyecto tenga un peso equivalente en la evaluación
              final, proporcionando una visión fiel del progreso de la gestión institucional. Los
              resultados se clasifican cualitativamente utilizando la siguiente{' '}
              <strong>Tabla de Semaforización</strong>:
            </p>
            <div className="flex justify-center mt-2">
              <table className="text-xs border border-border rounded-lg overflow-hidden bg-card">
                <caption className="text-xs font-semibold mb-1">Tabla de Semaforización</caption>
                <thead>
                  <tr className="bg-[#0D2D50] text-white">
                    <th className="px-6 py-2">Rango</th>
                    <th className="px-6 py-2">Nivel</th>
                    <th className="px-6 py-2">Color</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-6 py-1.5 border border-border">85% – 100%</td>
                    <td className="px-6 py-1.5 border border-border">Alto</td>
                    <td className="px-6 py-1.5 border border-border">
                      <div className="w-6 h-4 rounded bg-emerald-500 mx-auto" />
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-1.5 border border-border">60% – 84%</td>
                    <td className="px-6 py-1.5 border border-border">Medio</td>
                    <td className="px-6 py-1.5 border border-border">
                      <div className="w-6 h-4 rounded bg-amber-400 mx-auto" />
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-1.5 border border-border">0% – 59%</td>
                    <td className="px-6 py-1.5 border border-border">Bajo</td>
                    <td className="px-6 py-1.5 border border-border">
                      <div className="w-6 h-4 rounded bg-red-500 mx-auto" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              N/A indica que no hubo programación de metas activas para ese sub-producto o área en
              el período correspondiente.
            </p>
          </div>
        </section>

        {/* ══ 5. CUMPLIMIENTO POR TIPO DE ÁREA ══ */}
        {[
          {
            label: '5.1 Resumen General de Ejecución',
            comp: overallCompliance,
            isOverview: true,
          },
          {
            label: '5.2 Áreas Misionales',
            comp: missionCompliance,
            isOverview: false,
          },
          {
            label: '5.3 Áreas Transversales',
            comp: transversalCompliance,
            isOverview: false,
          },
        ].map(({ label, comp, isOverview }) => {
          const chartData = [
            {
              name: 'Alto',
              value: comp.total > 0 ? ((comp.highP + comp.highNP) / comp.total) * 100 : 0,
            },
            {
              name: 'Medio',
              value: comp.total > 0 ? (comp.medP / comp.total) * 100 : 0,
            },
            {
              name: 'Bajo',
              value: comp.total > 0 ? (comp.lowP / comp.total) * 100 : 0,
            },
          ];

          return (
            <section key={label}>
              <SectionTitle number="5" title={label} />
              <div className="text-sm text-justify bg-muted/40 rounded-xl border border-border p-4 mb-4 space-y-2">
                <p>
                  Durante {periodLabel.toLowerCase()},{' '}
                  {isOverview ? 'la institución en general registró' : 'estas áreas registraron'}{' '}
                  <strong>{comp.totalP}</strong> metas programadas activas y{' '}
                  <strong>{comp.totalNP}</strong> metas adicionales no previstas. Del total de{' '}
                  <strong>{comp.total}</strong> metas evaluadas:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>Alto cumplimiento (≥85%):</strong> {comp.highP + comp.highNP} meta(s) —{' '}
                    {comp.total > 0
                      ? (((comp.highP + comp.highNP) / comp.total) * 100).toFixed(1)
                      : '0.0'}
                    %
                  </li>
                  <li>
                    <strong>Cumplimiento medio (60–84%):</strong> {comp.medP} meta(s) —{' '}
                    {comp.total > 0 ? ((comp.medP / comp.total) * 100).toFixed(1) : '0.0'}%
                  </li>
                  <li>
                    <strong>Bajo cumplimiento (&lt;60%):</strong> {comp.lowP} meta(s) —{' '}
                    {comp.total > 0 ? ((comp.lowP / comp.total) * 100).toFixed(1) : '0.0'}%
                  </li>
                </ul>
              </div>

              <div className="grid md:grid-cols-2 gap-6 items-start">
                <div>
                  <p className="text-xs font-semibold text-center text-muted-foreground mb-2">
                    % Metas por nivel de cumplimiento
                  </p>
                  <ComplianceChart data={chartData} />
                </div>
                <ComplianceTable comp={comp} />
              </div>

              {isOverview && (
                <div className="bg-muted/40 border border-border rounded-lg p-5 mt-6 mb-8">
                  <h3 className="text-sm font-bold text-[#0D2D50] dark:text-sky-300 border-b border-border pb-2 mb-3">
                    Resumen de Ejecución (Interpretación Técnica)
                  </h3>

                  <p className="text-sm text-foreground/90 mb-3 text-justify">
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

                  <p className="text-sm text-foreground/90 mb-3 text-justify">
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
                      'Durante el período evaluado, no se identificaron productos con cumplimiento en el rango intermedio (60–84%), indicando una marcada polarización entre metas completadas y aquellas en fase inicial.'
                    )}
                  </p>

                  <p className="text-sm text-foreground/90 text-justify">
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
            </section>
          );
        })}

        {/* ══ 6. DESEMPEÑO POR ÁREA ══ */}
        <section>
          <SectionTitle number="6" title="Desempeño Físico y Presupuestario por Área" />
          {[
            { title: '6.1 Áreas Misionales', names: missionAreaNames },
            { title: '6.2 Áreas Transversales', names: transversalAreaNames },
          ].map(({ title, names }) => (
            <div key={title} className="mb-6">
              <h3 className="font-semibold text-base mb-3 text-[#0D2D50] dark:text-sky-300">
                {title}
              </h3>
              <div className="rounded-xl border border-border overflow-x-auto bg-card">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#0D2D50] text-white text-xs">
                      <th className="text-left px-4 py-3">Área</th>
                      <th className="text-center px-4 py-3 w-40">% Ejecución Física</th>
                      <th className="text-center px-4 py-3 w-28">Desempeño</th>
                      <th className="text-right px-4 py-3 w-36">Presup. Asignado</th>
                      <th className="text-right px-4 py-3 w-40">Monto Aprobado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {names.map((name) => {
                      const entry = reportData.areaPerformanceMap[name];
                      const perf = entry?.perf ?? null;
                      const { level, color, bg } = getPerformanceLevel(perf);
                      const budget = budgetCrossRef.byArea[name];

                      return (
                        <tr
                          key={name}
                          className="border-t border-border hover:bg-muted/30 transition-colors"
                        >
                          <td className="px-4 py-3 font-medium">
                            <div>{name}</div>
                            {entry && entry.unprogrammedExecCount > 0 && perf === null && (
                              <div className="text-[11px] text-muted-foreground mt-0.5">
                                {entry.unprogrammedExecCount} meta(s) no prevista(s) ejecutada(s)
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center">
                            {perf !== null ? (
                              <div className="space-y-1">
                                <div className="text-sm font-semibold tabular-nums">
                                  {perf.toFixed(2)}%
                                </div>
                                <ProgressBar value={perf} />
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-xs">N/A</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span
                              className={cn(
                                'inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold',
                                bg,
                                color
                              )}
                            >
                              {level}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right text-xs tabular-nums text-muted-foreground">
                            {budget && budget.assignedBudget > 0
                              ? formatCurrencyDop(budget.assignedBudget)
                              : 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-right text-xs tabular-nums">
                            {budget && budget.approvedAmount > 0 ? (
                              <div>
                                <div className="font-semibold">
                                  {formatCurrencyDop(budget.approvedAmount)}
                                </div>
                                {budget.financialPct !== null && (
                                  <div className="text-[11px] text-muted-foreground">
                                    {budget.financialPct.toFixed(1)}% del asignado
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">DOP 0.00</span>
                            )}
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
            N/A indica que no hubo programación de metas activas en el período seleccionado.
          </p>
        </section>

        {/* ══ 7. MATRIZ DE ACTIVIDADES ══ */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
            <SectionTitle number="7" title="Matrices de Actividades por Área" />
            {saveState !== 'idle' && (
              <span className="text-xs text-muted-foreground no-print">
                {saveState === 'saving'
                  ? 'Guardando justificaciones...'
                  : 'Justificaciones guardadas'}
              </span>
            )}
          </div>

          {/* ── Filter & Expand/Collapse toolbar ── */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 mb-6 p-3 rounded-xl border border-border bg-muted/30 no-print">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                value={matrixSearch}
                onChange={(e) => setMatrixSearch(e.target.value)}
                placeholder="Buscar área, proyecto o sub-producto..."
                className="pl-8 bg-card"
              />
            </div>
            <Select
              value={matrixFilter}
              onValueChange={(v) => setMatrixFilter(v as MatrixFilter)}
            >
              <SelectTrigger className="w-full md:w-[220px] bg-card">
                <SelectValue placeholder="Filtrar desempeño" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las áreas</SelectItem>
                <SelectItem value="high">Desempeño Alto (≥ 85%)</SelectItem>
                <SelectItem value="medium">Desempeño Medio (60–84%)</SelectItem>
                <SelectItem value="low">Desempeño Bajo (&lt; 60%)</SelectItem>
                <SelectItem value="under79">Con sub-productos &lt; 79%</SelectItem>
              </SelectContent>
            </Select>
            {(matrixSearch !== '' || matrixFilter !== 'all') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setMatrixSearch('');
                  setMatrixFilter('all');
                }}
              >
                <FilterX className="mr-1.5 h-4 w-4" /> Limpiar
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={toggleExpandAllAreas}
              disabled={visibleAreaNames.length === 0}
            >
              {allVisibleExpanded ? (
                <>
                  <ChevronsDownUp className="mr-1.5 h-4 w-4" /> Contraer todas
                </>
              ) : (
                <>
                  <ChevronsUpDown className="mr-1.5 h-4 w-4" /> Expandir todas
                </>
              )}
            </Button>
          </div>

          {visibleAreaNames.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              No se encontraron áreas o proyectos que coincidan con el filtro aplicado.
            </div>
          ) : (
            [
              { title: '7.1 Áreas Misionales', names: missionAreaNames },
              { title: '7.2 Áreas Transversales', names: transversalAreaNames },
            ].map(({ title, names }) => {
              const filteredGroupNames = names.filter((n) => visibleAreaSet.has(n));
              if (filteredGroupNames.length === 0) return null;

              return (
                <div key={title} className="mb-8 last:mb-0">
                  <h3 className="font-bold text-[#0D2D50] dark:text-sky-300 mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-[#0D2D50] dark:bg-sky-400 rounded-full inline-block" />
                    {title}
                  </h3>

                  <div className="space-y-4">
                    {filteredGroupNames.map((areaName) => {
                      const areaProjects = reportData.projectRows.filter(
                        (p) => p.area === areaName
                      );
                      if (areaProjects.length === 0) return null;

                      const isExpanded = expandedAreas[areaName] ?? false;
                      const perfEntry = reportData.areaPerformanceMap[areaName];
                      const perf = perfEntry?.perf ?? null;
                      const perfMeta = getPerformanceLevel(perf);
                      const summaryText = buildAreaSummaryText(areaName, perfEntry, isAnnual);
                      const underperformingProjects =
                        reportData.underperformersByArea[areaName] || [];

                      return (
                        <div
                          key={areaName}
                          className="border border-border rounded-xl overflow-hidden bg-card shadow-sm"
                        >
                          <button
                            type="button"
                            className="w-full flex items-center justify-between gap-3 px-5 py-3.5 bg-muted/40 hover:bg-muted/70 transition-colors no-print"
                            onClick={() =>
                              setExpandedAreas((prev) => ({
                                ...prev,
                                [areaName]: !prev[areaName],
                              }))
                            }
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-wrap">
                              <span className="font-semibold text-sm text-left text-[#0D2D50] dark:text-sky-300">
                                {areaName}
                              </span>
                              <span
                                className={cn(
                                  'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums',
                                  perfMeta.bg,
                                  perfMeta.color
                                )}
                              >
                                {perf !== null ? `${perf.toFixed(1)}%` : 'N/A'}
                              </span>
                              {underperformingProjects.length > 0 && (
                                <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                                  {underperformingProjects.length} meta(s) &lt;79%
                                </span>
                              )}
                            </div>
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                            )}
                          </button>

                          <div className={cn('print:block', isExpanded ? 'block' : 'hidden')}>
                            <div className="px-5 py-4 border-t border-border">
                              <h4 className="font-bold text-sm text-[#0D2D50] dark:text-sky-300 mb-2">
                                {areaName}
                              </h4>
                              <p className="text-xs text-justify leading-relaxed text-muted-foreground mb-4 bg-muted/40 p-3 rounded-lg border border-border">
                                {summaryText}
                              </p>

                              <div className="overflow-x-auto border border-border rounded-lg">
                                <table className="w-full text-xs">
                                  <thead>
                                    <tr className="bg-[#0D2D50] text-white">
                                      <th className="text-left px-3 py-2.5 w-1/4">
                                        Proyecto / Producto Institucional
                                      </th>
                                      <th className="text-left px-3 py-2.5">Sub-producto</th>
                                      <th className="text-center px-3 py-2.5 w-24">Ud. Medida</th>
                                      <th className="text-center px-3 py-2.5 w-20">Meta Anual</th>
                                      {!isAnnual && (
                                        <th className="text-center px-3 py-2.5 w-20">Prog.</th>
                                      )}
                                      {!isAnnual && (
                                        <th className="text-center px-3 py-2.5 w-20">Ejec.</th>
                                      )}
                                      <th className="text-center px-3 py-2.5 w-24">% Ejecución</th>
                                      <th className="text-center px-3 py-2.5 w-28">Estado</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {areaProjects.map((proj) =>
                                      proj.subProducts.map((sp, si) => (
                                        <tr
                                          key={`${proj.id}-${sp.id}`}
                                          className={cn(
                                            'border-t border-border',
                                            si === 0 ? 'bg-card' : 'bg-muted/20'
                                          )}
                                        >
                                          {si === 0 && (
                                            <td
                                              className="px-3 py-2.5 font-medium align-top text-foreground"
                                              rowSpan={proj.subProducts.length}
                                            >
                                              {proj.name}
                                            </td>
                                          )}
                                          <td className="px-3 py-2.5 text-muted-foreground">
                                            {sp.name || 'N/A'}
                                          </td>
                                          <td className="px-3 py-2.5 text-center text-muted-foreground">
                                            {sp.unitOfMeasure || 'N/A'}
                                          </td>
                                          <td className="px-3 py-2.5 text-center font-medium tabular-nums">
                                            {sp.annualGoal > 0 ? sp.annualGoal : 'N/A'}
                                          </td>
                                          {!isAnnual && (
                                            <td className="px-3 py-2.5 text-center font-medium tabular-nums">
                                              {sp.programmed}
                                            </td>
                                          )}
                                          {!isAnnual && (
                                            <td className="px-3 py-2.5 text-center font-medium tabular-nums">
                                              {sp.executed}
                                            </td>
                                          )}
                                          <td className="px-3 py-2.5 text-center">
                                            <span className="font-bold text-[#0D2D50] dark:text-sky-300 tabular-nums">
                                              {isAnnual
                                                ? sp.annualGoal > 0
                                                  ? `${sp.progress.toFixed(1)}%`
                                                  : 'N/A'
                                                : sp.pct !== null
                                                  ? `${sp.pct.toFixed(1)}%`
                                                  : 'N/A'}
                                            </span>
                                          </td>
                                          <td className="px-3 py-2.5 text-center">
                                            <Badge
                                              variant="outline"
                                              className={cn(
                                                'text-[10px] px-2 font-semibold whitespace-nowrap',
                                                POA_STATUS_BADGE_CLASSES[sp.status] || ''
                                              )}
                                            >
                                              {sp.status}
                                            </Badge>
                                          </td>
                                        </tr>
                                      ))
                                    )}
                                  </tbody>
                                </table>
                              </div>

                              {/* ── Justificaciones para proyectos con ejecución < 79% ── */}
                              {underperformingProjects.length > 0 && (
                                <div className="mt-4 p-3.5 border border-dashed border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/25 rounded-lg">
                                  <h5 className="text-xs font-bold text-red-800 dark:text-red-300 mb-2.5 pb-1.5 border-b border-red-200 dark:border-red-900">
                                    Justificación de Metas con Baja Ejecución (&lt; 79%)
                                  </h5>
                                  {underperformingProjects.map(
                                    ({ projName, spName, pct, key, projectId, subProductId }) => {
                                      const val = resolveJustificationText(
                                        justifications,
                                        activeTab,
                                        projectId,
                                        subProductId
                                      );
                                      return (
                                        <div key={key} className="mb-3 last:mb-0">
                                          <div className="mb-1 text-xs text-foreground flex gap-1.5">
                                            <span>•</span>
                                            <span>
                                              Justificación del subproducto <strong>{spName}</strong>
                                              , del proyecto <strong>{projName}</strong>, con
                                              ejecución de <strong>{pct.toFixed(1)}%</strong>:
                                            </span>
                                          </div>
                                          <textarea
                                            className="w-full text-xs p-2 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary bg-card text-foreground"
                                            placeholder="Escriba la justificación técnica o administrativa para este resultado..."
                                            value={val}
                                            onChange={(e) =>
                                              updateJustification(key, e.target.value)
                                            }
                                            rows={2}
                                          />
                                        </div>
                                      );
                                    }
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}

export default function PoaReport2026() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 max-w-6xl mx-auto">
          <Skeleton className="h-10 w-80" />
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <PoaReport2026Content />
    </Suspense>
  );
}
