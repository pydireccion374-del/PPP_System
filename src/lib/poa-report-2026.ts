import {
  MISSION_AREAS,
  calculateProjectProgress,
  compareNaturalEs,
  type MonitoringDataState,
} from '@/lib/poa-calculations';
import { q1Data, q2Data } from '@/lib/poa-data';
import type {
  AreaDetails,
  BudgetRequest,
  PoaMonitoringData,
  Project,
  QuarterlyData,
  SubProduct,
} from '@/lib/types';

export type ReportQuarter = '1' | '2' | '3' | '4';
export type ReportTabId = ReportQuarter | 'general';

export const REPORT_YEAR = 2026;
export const REPORT_QUARTERS: readonly ReportQuarter[] = ['1', '2', '3', '4'];

export const QUARTER_LABELS_SHORT: Record<ReportQuarter, string> = {
  '1': 'Trimestre 1 (Ene–Mar)',
  '2': 'Trimestre 2 (Abr–Jun)',
  '3': 'Trimestre 3 (Jul–Sep)',
  '4': 'Trimestre 4 (Oct–Dic)',
};

export const QUARTER_LABELS_LONG: Record<ReportQuarter, string> = {
  '1': 'Primer Trimestre (Enero – Marzo)',
  '2': 'Segundo Trimestre (Abril – Junio)',
  '3': 'Tercer Trimestre (Julio – Septiembre)',
  '4': 'Cuarto Trimestre (Octubre – Diciembre)',
};

export const INSTITUTIONAL_VALUES = [
  'Transparencia',
  'Compromiso',
  'Respeto',
  'Ética',
  'Calidad en el servicio',
  'Resiliencia',
  'Innovación',
] as const;

export const STRATEGIC_AXES_DATA = [
  {
    axis: '1. Optimización de la Gestión Operativa y Administrativa en el Ministerio de Cultura y sus dependencias',
    objectives: [
      '1.1 Asegurar una asignación presupuestaria adecuada para proyectos y procesos culturales estratégicos.',
      '1.2 Diseñar e implementar un sistema de gestión eficiente para agilizar procesos internos en las instituciones.',
      '1.3 Centralizar las estadísticas institucionales a través de plataformas tecnológicas modernas y accesibles.',
    ],
  },
  {
    axis: '2. Promoción y Valoración de la Cultura Nacional',
    objectives: [
      '2.1 Fomentar la integración del arte, el patrimonio y las manifestaciones culturales en las políticas y programas educativos, turísticos y de desarrollo social.',
      '2.2 Crear estrategias para asegurar el acceso equitativo a actividades, espacios y eventos culturales en todo el país y a nivel internacional.',
      '2.3 Promover y fomentar el consumo de bienes y servicios culturales nacionales frente a la globalización mediante incentivos a la creación artística dominicana.',
    ],
  },
  {
    axis: '3. Profesionalización y Desarrollo de las Industrias Culturales',
    objectives: [
      '3.1 Establecer programas de promoción y diversificación de la oferta cultural a través de formación y capacitación continua para el acceso a nuevos mercados y públicos.',
      '3.2 Diseñar programas de incentivo y acceso a financiamiento que apoyen el desarrollo de las industrias creativas y culturales.',
      '3.3 Implementar mecanismos de protección laboral y económica para los artistas dominicanos.',
    ],
  },
  {
    axis: '4. Generación de Conocimiento y Fortalecimiento del Análisis Cultural',
    objectives: [
      '4.1 Crear un sistema nacional de estadísticas culturales que centralice la información del sector.',
      '4.2 Fortalecer capacidades en metodologías de investigación cultural mediante alianzas con universidades y centros académicos.',
      '4.3 Regular y promover acuerdos de co-propiedad en investigaciones del sector cultural realizadas por universidades y centros privados.',
    ],
  },
] as const;

export function sanitizeReportValue(v: unknown): number {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (v === 'N/A' || v === null || v === undefined) return 0;
  const num = parseFloat(String(v));
  return Number.isNaN(num) || !Number.isFinite(num) ? 0 : num;
}

export function getAreaArticle(areaName: string): string {
  if (
    areaName.startsWith('Dirección') ||
    areaName.startsWith('Comisión') ||
    areaName.startsWith('Oficina') ||
    areaName.startsWith('Gobernación')
  ) {
    return 'La';
  }
  if (areaName.startsWith('Viceministerio')) return 'El';
  return '';
}

export interface PerformanceBadgeMeta {
  level: 'Alto' | 'Medio' | 'Bajo' | 'N/A';
  color: string;
  bg: string;
  printColor: string;
  printBg: string;
}

export function getPerformanceLevel(pct: number | null): PerformanceBadgeMeta {
  if (pct === null) {
    return {
      level: 'N/A',
      color: 'text-slate-600 dark:text-slate-300',
      bg: 'bg-slate-100 dark:bg-slate-800',
      printColor: '#64748b',
      printBg: '#f1f5f9',
    };
  }
  if (pct >= 85) {
    return {
      level: 'Alto',
      color: 'text-emerald-700 dark:text-emerald-300',
      bg: 'bg-emerald-100 dark:bg-emerald-950/60',
      printColor: '#065f46',
      printBg: '#d1fae5',
    };
  }
  if (pct >= 60) {
    return {
      level: 'Medio',
      color: 'text-amber-700 dark:text-amber-300',
      bg: 'bg-amber-100 dark:bg-amber-950/60',
      printColor: '#92400e',
      printBg: '#fef3c7',
    };
  }
  return {
    level: 'Bajo',
    color: 'text-red-700 dark:text-red-300',
    bg: 'bg-red-100 dark:bg-red-950/60',
    printColor: '#991b1b',
    printBg: '#fee2e2',
  };
}

export function getJustificationKey(
  tab: ReportTabId,
  projectId: string,
  subProductId: string
): string {
  return `${tab}::${projectId}-${subProductId}`;
}

export function resolveJustificationText(
  justifications: Record<string, string>,
  tab: ReportTabId,
  projectId: string,
  subProductId: string
): string {
  const periodKey = getJustificationKey(tab, projectId, subProductId);
  if (justifications[periodKey] !== undefined) {
    return justifications[periodKey];
  }
  const legacyKey = `${projectId}-${subProductId}`;
  return justifications[legacyKey] || '';
}

export function buildMonitoringMap2026(
  projects: Project[],
  monitoringRecords: PoaMonitoringData[],
  year = REPORT_YEAR
): MonitoringDataState {
  const monMap = new Map(
    monitoringRecords.map((d) => [`${d.projectId}-${d.subProductId}-${d.year}`, d.quarters])
  );
  const md: MonitoringDataState = {};

  projects.forEach((project) => {
    const sps = project.subProducts?.length
      ? project.subProducts
      : [{ id: 'default', name: 'N/A' } as SubProduct];

    sps.forEach((sp) => {
      const key = `${project.id}-${sp.id}`;
      const fullKey = `${key}-${year}`;
      if (monMap.has(fullKey)) {
        const raw = monMap.get(fullKey)!;
        const clean: Record<ReportQuarter, QuarterlyData> = {
          '1': {
            programmed: sanitizeReportValue(raw['1']?.programmed),
            executed: sanitizeReportValue(raw['1']?.executed),
            status: raw['1']?.status || 'Sin Ejecución',
            observation: raw['1']?.observation || '',
            evidenceUrl: raw['1']?.evidenceUrl,
          },
          '2': {
            programmed: sanitizeReportValue(raw['2']?.programmed),
            executed: sanitizeReportValue(raw['2']?.executed),
            status: raw['2']?.status || 'Sin Ejecución',
            observation: raw['2']?.observation || '',
            evidenceUrl: raw['2']?.evidenceUrl,
          },
          '3': {
            programmed: sanitizeReportValue(raw['3']?.programmed),
            executed: sanitizeReportValue(raw['3']?.executed),
            status: raw['3']?.status || 'Sin Ejecución',
            observation: raw['3']?.observation || '',
            evidenceUrl: raw['3']?.evidenceUrl,
          },
          '4': {
            programmed: sanitizeReportValue(raw['4']?.programmed),
            executed: sanitizeReportValue(raw['4']?.executed),
            status: raw['4']?.status || 'Sin Ejecución',
            observation: raw['4']?.observation || '',
            evidenceUrl: raw['4']?.evidenceUrl,
          },
        };
        md[key] = clean;
      } else {
        const q1 = q1Data[`${project.name}/${sp.name}`] || {};
        const q2 = q2Data[`${project.name}/${sp.name}`] || {};
        md[key] = {
          '1': {
            status: 'Sin Ejecución',
            ...q1,
            programmed: sanitizeReportValue(q1.programmed),
            executed: sanitizeReportValue(q1.executed),
          },
          '2': {
            status: 'Sin Ejecución',
            ...q2,
            programmed: sanitizeReportValue(q2.programmed),
            executed: sanitizeReportValue(q2.executed),
          },
          '3': { programmed: 0, executed: 0, status: 'Sin Ejecución' },
          '4': { programmed: 0, executed: 0, status: 'Sin Ejecución' },
        };
      }
    });
  });

  return md;
}

export interface ReportSubProductRow {
  id: string;
  name: string;
  unitOfMeasure?: string;
  annualGoal: number;
  programmed: number;
  executed: number;
  pct: number | null;
  progress: number;
  status: QuarterlyData['status'];
  observation?: string;
  isExcludedStatus: boolean;
}

export interface ReportProjectRow {
  id: string;
  name: string;
  area: Project['area'];
  assignedAmount: number;
  pct: number | null;
  progress: number;
  status: QuarterlyData['status'];
  programmed: number;
  executed: number;
  hasRelevantActivity: boolean;
  subProducts: ReportSubProductRow[];
}

export interface ComplianceStats {
  highP: number;
  medP: number;
  lowP: number;
  highNP: number;
  totalP: number;
  totalNP: number;
  total: number;
}

export interface SummaryKpis {
  total: number;
  relevantTotal: number;
  completed: number;
  inProgress: number;
  delayed: number;
  planned: number;
  noProgress: number;
  canceled: number;
  postponed: number;
  quarterlyExecution: number;
}

export interface TopProductItem {
  projectId: string;
  subProductId: string;
  projName: string;
  spName: string;
  area: string;
  pct: number;
}

export interface AreaPerformanceEntry {
  areaName: string;
  perf: number | null;
  projectCount: number;
  programmedGoalsCount: number;
  unprogrammedExecCount: number;
  completedProjectsCount: number;
}

export interface UnderperformingItem {
  key: string;
  legacyKey: string;
  projectId: string;
  subProductId: string;
  projName: string;
  spName: string;
  pct: number;
}

export interface QuarterlyEvolutionItem {
  quarter: ReportQuarter;
  shortLabel: string;
  activeProjects: number;
  completedProjects: number;
  inProgressProjects: number;
  programmedGoals: number;
  unprogrammedGoals: number;
  executionPct: number;
  highCount: number;
  medCount: number;
  lowCount: number;
}

export interface BudgetAreaCrossRef {
  areaName: string;
  assignedBudget: number;
  requestedAmount: number;
  approvedAmount: number;
  pendingAmount: number;
  requestCount: number;
  approvedCount: number;
  financialPct: number | null;
  physicalPct: number | null;
}

export interface BudgetCrossReferenceSummary {
  totalAssigned: number;
  totalRequested: number;
  totalApproved: number;
  totalPending: number;
  totalRequestsCount: number;
  approvedRequestsCount: number;
  overallFinancialPct: number | null;
  byArea: Record<string, BudgetAreaCrossRef>;
  byProject: Record<
    string,
    {
      requestedAmount: number;
      approvedAmount: number;
      pendingAmount: number;
      requestCount: number;
    }
  >;
}

export interface Report2026Dataset {
  isAnnual: boolean;
  tab: ReportTabId;
  periodLabel: string;
  missionAreaNames: string[];
  transversalAreaNames: string[];
  projectRows: ReportProjectRow[];
  missionCompliance: ComplianceStats;
  transversalCompliance: ComplianceStats;
  overallCompliance: ComplianceStats;
  summaryKpis: SummaryKpis;
  topProducts: TopProductItem[];
  areaPerformanceMap: Record<string, AreaPerformanceEntry>;
  underperformersByArea: Record<string, UnderperformingItem[]>;
  highHighlightProjects: string[];
  lowHighlightProjects: string[];
  quarterlyEvolution: QuarterlyEvolutionItem[];
  budgetCrossRef: BudgetCrossReferenceSummary;
}

function normalizeTextKey(value: string | undefined | null): string {
  return (value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function isCanceledOrPostponed(status: string): boolean {
  return status === 'Cancelado' || status === 'Pospuesto';
}

function computeProjectRowsForTab(
  sortedProjects: Project[],
  monitoringData: MonitoringDataState,
  tab: ReportTabId
): ReportProjectRow[] {
  const isAnnual = tab === 'general';
  const calcTab = isAnnual ? 'overview' : tab;

  return sortedProjects.map((project) => {
    const rawSubProducts = project.subProducts?.length
      ? project.subProducts
      : [{ id: 'default', name: 'N/A' } as SubProduct];

    const calc = calculateProjectProgress(project, monitoringData, calcTab);

    const subProducts: ReportSubProductRow[] = rawSubProducts.map((sp, idx) => {
      const spCalc = calc.subProductProgress[idx];
      const qMap = monitoringData[`${project.id}-${sp.id}`];
      const annualGoal = sp.annualGoal || 0;

      if (isAnnual) {
        const programmed = REPORT_QUARTERS.reduce(
          (sum, q) => sum + (qMap?.[q]?.programmed || 0),
          0
        );
        const executed = REPORT_QUARTERS.reduce(
          (sum, q) => sum + (qMap?.[q]?.executed || 0),
          0
        );
        const status = spCalc?.status || 'Sin Ejecución';
        const pct =
          annualGoal > 0
            ? Math.min((executed / annualGoal) * 100, 100)
            : executed > 0
              ? 100
              : null;

        return {
          id: sp.id,
          name: sp.name,
          unitOfMeasure: sp.unitOfMeasure,
          annualGoal,
          programmed,
          executed,
          pct,
          progress: spCalc?.progress ?? 0,
          status,
          isExcludedStatus: isCanceledOrPostponed(status),
        };
      }

      const qData = qMap?.[tab];
      const programmed = qData?.programmed ?? 0;
      const executed = qData?.executed ?? 0;
      const status = qData?.status ?? 'Sin Ejecución';
      const pct = programmed > 0 ? Math.min((executed / programmed) * 100, 100) : null;

      return {
        id: sp.id,
        name: sp.name,
        unitOfMeasure: sp.unitOfMeasure,
        annualGoal,
        programmed,
        executed,
        pct,
        progress: spCalc?.progress ?? 0,
        status,
        observation: qData?.observation || '',
        isExcludedStatus: isCanceledOrPostponed(status),
      };
    });

    const totalProgrammed = subProducts.reduce((sum, sp) => sum + sp.programmed, 0);
    const totalExecuted = subProducts.reduce((sum, sp) => sum + sp.executed, 0);

    const activeSps = subProducts.filter((sp) => !sp.isExcludedStatus);
    const hasRelevantTargets = isAnnual
      ? activeSps.some((sp) => sp.annualGoal > 0)
      : activeSps.some((sp) => sp.programmed > 0);

    const hasRelevantActivity = isAnnual
      ? true
      : subProducts.some((sp) => sp.programmed > 0 || sp.executed > 0);

    const pct = hasRelevantTargets ? calc.progress : null;

    return {
      id: project.id,
      name: project.name,
      area: project.area,
      assignedAmount: project.assignedAmount ?? 0,
      pct,
      progress: calc.progress,
      status: calc.status,
      programmed: totalProgrammed,
      executed: totalExecuted,
      hasRelevantActivity,
      subProducts,
    };
  });
}

function computeComplianceForAreas(
  projectRows: ReportProjectRow[],
  areaNames: string[],
  isAnnual: boolean
): ComplianceStats {
  const areaSet = new Set(areaNames);
  const filtered = projectRows.filter((p) => areaSet.has(p.area));

  let highP = 0;
  let medP = 0;
  let lowP = 0;
  let highNP = 0;
  let totalP = 0;
  let totalNP = 0;

  filtered.forEach((project) => {
    project.subProducts.forEach((sp) => {
      if (sp.isExcludedStatus) return;

      const programmedBasis = isAnnual
        ? sp.programmed > 0
          ? sp.programmed
          : sp.executed > 0 && sp.annualGoal > 0
            ? sp.annualGoal
            : 0
        : sp.programmed;

      if (programmedBasis > 0) {
        totalP++;
        const pct = Math.min((sp.executed / programmedBasis) * 100, 100);
        if (pct >= 85) highP++;
        else if (pct >= 60) medP++;
        else lowP++;
      } else if (sp.executed > 0) {
        totalNP++;
        highNP++;
      }
    });
  });

  return {
    highP,
    medP,
    lowP,
    highNP,
    totalP,
    totalNP,
    total: totalP + totalNP,
  };
}

function computeSummaryKpis(
  projectRows: ReportProjectRow[],
  isAnnual: boolean
): SummaryKpis {
  const relevantProjects = isAnnual
    ? projectRows
    : projectRows.filter((p) => p.hasRelevantActivity);

  const activeProjects = relevantProjects.filter((p) => !isCanceledOrPostponed(p.status));

  const completed = activeProjects.filter((p) => p.status === 'Completado').length;
  const delayed = activeProjects.filter((p) => p.status === 'Retrasado').length;
  const inProgress = activeProjects.filter(
    (p) => p.status === 'En Ejecución' || p.status === 'Retrasado'
  ).length;
  const planned = activeProjects.filter((p) => p.status === 'Planificado').length;
  const noProgress = activeProjects.filter((p) => p.status === 'Sin Ejecución').length;
  const canceled = relevantProjects.filter((p) => p.status === 'Cancelado').length;
  const postponed = relevantProjects.filter((p) => p.status === 'Pospuesto').length;

  const progressValues = activeProjects
    .filter((p) => (isAnnual ? true : p.pct !== null))
    .map((p) => (isAnnual ? p.progress : (p.pct ?? 0)));

  const quarterlyExecution =
    progressValues.length > 0
      ? Math.min(
          progressValues.reduce((sum, val) => sum + val, 0) / progressValues.length,
          100
        )
      : 0;

  return {
    total: projectRows.length,
    relevantTotal: relevantProjects.length,
    completed,
    inProgress,
    delayed,
    planned,
    noProgress,
    canceled,
    postponed,
    quarterlyExecution,
  };
}

export function computeReport2026Data(
  projects: Project[],
  areas: AreaDetails[],
  monitoringData: MonitoringDataState,
  tab: ReportTabId,
  requests: BudgetRequest[] = [],
  year = REPORT_YEAR
): Report2026Dataset {
  const isAnnual = tab === 'general';
  const periodLabel = isAnnual ? `Año ${year}` : QUARTER_LABELS_SHORT[tab];

  const sortedProjects = [...projects].sort((a, b) => compareNaturalEs(a.name, b.name));

  const discoveredAreas = new Set<string>(areas.map((a) => a.name));
  sortedProjects.forEach((p) => discoveredAreas.add(p.area));

  const transversalAreaNames = Array.from(discoveredAreas)
    .filter((name) => !MISSION_AREAS.includes(name))
    .sort((a, b) => compareNaturalEs(a, b));

  const allAreaNames = [...MISSION_AREAS, ...transversalAreaNames];

  const projectRows = computeProjectRowsForTab(sortedProjects, monitoringData, tab);

  const missionCompliance = computeComplianceForAreas(projectRows, MISSION_AREAS, isAnnual);
  const transversalCompliance = computeComplianceForAreas(
    projectRows,
    transversalAreaNames,
    isAnnual
  );
  const overallCompliance: ComplianceStats = {
    highP: missionCompliance.highP + transversalCompliance.highP,
    medP: missionCompliance.medP + transversalCompliance.medP,
    lowP: missionCompliance.lowP + transversalCompliance.lowP,
    highNP: missionCompliance.highNP + transversalCompliance.highNP,
    totalP: missionCompliance.totalP + transversalCompliance.totalP,
    totalNP: missionCompliance.totalNP + transversalCompliance.totalNP,
    total: missionCompliance.total + transversalCompliance.total,
  };

  const summaryKpis = computeSummaryKpis(projectRows, isAnnual);

  // Top 10 Sub-products (> 80%), deterministic tie-breaker by project & subproduct natural order
  const topCandidates: TopProductItem[] = [];
  projectRows.forEach((proj) => {
    proj.subProducts.forEach((sp) => {
      if (sp.isExcludedStatus) return;
      const hasTarget = isAnnual ? sp.annualGoal > 0 : sp.programmed > 0;
      const val = isAnnual ? sp.progress : sp.pct;
      if (hasTarget && val !== null && val > 80) {
        topCandidates.push({
          projectId: proj.id,
          subProductId: sp.id,
          projName: proj.name,
          spName: sp.name || 'N/A',
          area: proj.area,
          pct: val,
        });
      }
    });
  });

  topCandidates.sort((a, b) => {
    const diff = b.pct - a.pct;
    if (Math.abs(diff) > 0.001) return diff;
    const pCmp = compareNaturalEs(a.projName, b.projName);
    if (pCmp !== 0) return pCmp;
    return compareNaturalEs(a.spName, b.spName);
  });
  const topProducts = topCandidates.slice(0, 10);

  // Area performance & underperformers
  const areaPerformanceMap: Record<string, AreaPerformanceEntry> = {};
  const underperformersByArea: Record<string, UnderperformingItem[]> = {};

  allAreaNames.forEach((areaName) => {
    const areaProj = projectRows.filter((p) => p.area === areaName);
    const activeAreaProj = areaProj.filter((p) => !isCanceledOrPostponed(p.status));

    const areaSubs = areaProj.flatMap((p) => p.subProducts);
    const programmedGoalsCount = areaSubs.filter(
      (sp) => !sp.isExcludedStatus && (isAnnual ? sp.annualGoal > 0 : sp.programmed > 0)
    ).length;
    const unprogrammedExecCount = areaSubs.filter(
      (sp) => !sp.isExcludedStatus && sp.programmed === 0 && sp.executed > 0
    ).length;

    let perf: number | null = null;
    if (activeAreaProj.length > 0) {
      if (isAnnual) {
        const relevant = activeAreaProj.filter(
          (p) => p.progress > 0 || p.subProducts.some((sp) => !sp.isExcludedStatus && sp.annualGoal > 0)
        );
        if (relevant.length > 0) {
          perf = Math.min(
            relevant.reduce((sum, p) => sum + p.progress, 0) / relevant.length,
            100
          );
        }
      } else {
        const valid = activeAreaProj.filter((p) => p.pct !== null);
        if (valid.length > 0) {
          perf = Math.min(
            valid.reduce((sum, p) => sum + (p.pct ?? 0), 0) / valid.length,
            100
          );
        }
      }
    }

    areaPerformanceMap[areaName] = {
      areaName,
      perf,
      projectCount: areaProj.length,
      programmedGoalsCount,
      unprogrammedExecCount,
      completedProjectsCount: activeAreaProj.filter((p) => p.status === 'Completado').length,
    };

    const underItems: UnderperformingItem[] = [];
    areaProj.forEach((proj) => {
      proj.subProducts.forEach((sp) => {
        if (sp.isExcludedStatus) return;
        const pct = isAnnual ? sp.progress : (sp.pct ?? 0);
        const hasTarget = isAnnual ? sp.annualGoal > 0 : sp.programmed > 0;
        if (hasTarget && pct < 79) {
          underItems.push({
            key: getJustificationKey(tab, proj.id, sp.id),
            legacyKey: `${proj.id}-${sp.id}`,
            projectId: proj.id,
            subProductId: sp.id,
            projName: proj.name,
            spName: sp.name || 'N/A',
            pct,
          });
        }
      });
    });
    underperformersByArea[areaName] = underItems;
  });

  // Natural-ordered narrative highlight lists
  const highHighlightProjects = projectRows
    .filter((p) => !isCanceledOrPostponed(p.status))
    .filter((p) => (isAnnual ? p.progress >= 85 : p.pct !== null && p.pct >= 85))
    .slice(0, 3)
    .map((p) => p.name);

  const lowHighlightProjects = projectRows
    .filter((p) => !isCanceledOrPostponed(p.status))
    .filter((p) =>
      isAnnual
        ? p.subProducts.some((sp) => !sp.isExcludedStatus && sp.annualGoal > 0) && p.progress < 60
        : p.pct !== null && p.pct < 60
    )
    .slice(0, 3)
    .map((p) => p.name);

  // Quarterly progression (T1 - T4)
  const quarterlyEvolution: QuarterlyEvolutionItem[] = REPORT_QUARTERS.map((q) => {
    const qRows = computeProjectRowsForTab(sortedProjects, monitoringData, q);
    const qKpis = computeSummaryKpis(qRows, false);
    const qComp = computeComplianceForAreas(qRows, allAreaNames, false);
    return {
      quarter: q,
      shortLabel: `T${q}`,
      activeProjects: qKpis.relevantTotal,
      completedProjects: qKpis.completed,
      inProgressProjects: qKpis.inProgress,
      programmedGoals: qComp.totalP,
      unprogrammedGoals: qComp.totalNP,
      executionPct: qKpis.quarterlyExecution,
      highCount: qComp.highP + qComp.highNP,
      medCount: qComp.medP,
      lowCount: qComp.lowP,
    };
  });

  // Budget requests cross-reference (2026)
  const requestsForYear = requests.filter((req) => {
    if (req.status === 'Rejected' || req.status === 'Archived') return false;
    const createdYear = req.createdAt ? new Date(req.createdAt).getFullYear() : NaN;
    const startYear = req.startDate ? parseInt(req.startDate.slice(0, 4), 10) : NaN;
    if (!Number.isNaN(startYear)) return startYear === year;
    if (!Number.isNaN(createdYear)) return createdYear === year;
    return false;
  });

  const byArea: Record<string, BudgetAreaCrossRef> = {};
  allAreaNames.forEach((areaName) => {
    const assignedBudget = projectRows
      .filter((p) => p.area === areaName)
      .reduce((sum, p) => sum + (p.assignedAmount || 0), 0);

    const areaRequests = requestsForYear.filter((r) => r.area === areaName);
    const requestedAmount = areaRequests.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    const approvedRequests = areaRequests.filter((r) => r.status === 'Approved');
    const approvedAmount = approvedRequests.reduce(
      (sum, r) => sum + (Number(r.approvedAmount ?? r.amount) || 0),
      0
    );
    const pendingAmount = areaRequests
      .filter((r) => r.status === 'Pending' || r.status === 'En revisión' || r.status === 'Modificación')
      .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

    const financialPct =
      assignedBudget > 0 ? Math.min((approvedAmount / assignedBudget) * 100, 100) : null;

    byArea[areaName] = {
      areaName,
      assignedBudget,
      requestedAmount,
      approvedAmount,
      pendingAmount,
      requestCount: areaRequests.length,
      approvedCount: approvedRequests.length,
      financialPct,
      physicalPct: areaPerformanceMap[areaName]?.perf ?? null,
    };
  });

  const byProject: BudgetCrossReferenceSummary['byProject'] = {};
  requestsForYear.forEach((req) => {
    const projKey = normalizeTextKey(req.proyecto || req.projectName);
    if (!projKey) return;
    if (!byProject[projKey]) {
      byProject[projKey] = {
        requestedAmount: 0,
        approvedAmount: 0,
        pendingAmount: 0,
        requestCount: 0,
      };
    }
    byProject[projKey].requestCount += 1;
    byProject[projKey].requestedAmount += Number(req.amount) || 0;
    if (req.status === 'Approved') {
      byProject[projKey].approvedAmount += Number(req.approvedAmount ?? req.amount) || 0;
    } else if (
      req.status === 'Pending' ||
      req.status === 'En revisión' ||
      req.status === 'Modificación'
    ) {
      byProject[projKey].pendingAmount += Number(req.amount) || 0;
    }
  });

  const totalAssigned = Object.values(byArea).reduce((sum, a) => sum + a.assignedBudget, 0);
  const totalRequested = requestsForYear.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  const approvedList = requestsForYear.filter((r) => r.status === 'Approved');
  const totalApproved = approvedList.reduce(
    (sum, r) => sum + (Number(r.approvedAmount ?? r.amount) || 0),
    0
  );
  const totalPending = requestsForYear
    .filter((r) => r.status === 'Pending' || r.status === 'En revisión' || r.status === 'Modificación')
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

  return {
    isAnnual,
    tab,
    periodLabel,
    missionAreaNames: MISSION_AREAS,
    transversalAreaNames,
    projectRows,
    missionCompliance,
    transversalCompliance,
    overallCompliance,
    summaryKpis,
    topProducts,
    areaPerformanceMap,
    underperformersByArea,
    highHighlightProjects,
    lowHighlightProjects,
    quarterlyEvolution,
    budgetCrossRef: {
      totalAssigned,
      totalRequested,
      totalApproved,
      totalPending,
      totalRequestsCount: requestsForYear.length,
      approvedRequestsCount: approvedList.length,
      overallFinancialPct:
        totalAssigned > 0 ? Math.min((totalApproved / totalAssigned) * 100, 100) : null,
      byArea,
      byProject,
    },
  };
}

export function buildAreaSummaryText(
  areaName: string,
  entry: AreaPerformanceEntry,
  isAnnual: boolean
): string {
  const article = getAreaArticle(areaName);
  const areaTitle = `${article} ${areaName}`.trim();
  const totalProducts = entry.projectCount;
  let text = `${areaTitle} posee un total de ${totalProducts} ${
    totalProducts === 1 ? 'producto institucional' : 'productos institucionales'
  }.`;

  if (isAnnual) {
    if (entry.perf !== null) {
      text += ` Para el año evaluado, logró un cumplimiento general de ${entry.perf.toFixed(2)}%.`;
    } else {
      text += ` Para el año evaluado, no registró metas anuales programadas activas.`;
    }
    return text;
  }

  if (entry.programmedGoalsCount > 0 && entry.perf !== null) {
    text += ` Para el trimestre evaluado, se programaron ${entry.programmedGoalsCount} ${
      entry.programmedGoalsCount === 1 ? 'meta específica' : 'metas específicas'
    }, logrando un cumplimiento general de ${entry.perf.toFixed(2)}%.`;
  } else {
    text += ` Para el trimestre evaluado, no se reportaron metas programadas.`;
  }

  if (entry.unprogrammedExecCount > 0) {
    text += ` Adicionalmente, se destaca la ejecución de ${entry.unprogrammedExecCount} ${
      entry.unprogrammedExecCount === 1 ? 'meta no prevista' : 'metas no previstas'
    }, demostrando iniciativa en la gestión.`;
  }

  return text;
}

export function formatCurrencyDop(amount: number): string {
  return new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    maximumFractionDigits: 2,
  }).format(amount);
}

export function buildReportWordHtml(
  dataset: Report2026Dataset,
  justifications: Record<string, string>,
  year = REPORT_YEAR
): string {
  const esc = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const comp = dataset.overallCompliance;
  const pctHigh = comp.total > 0 ? (((comp.highP + comp.highNP) / comp.total) * 100).toFixed(1) : '0.0';
  const pctMed = comp.total > 0 ? ((comp.medP / comp.total) * 100).toFixed(1) : '0.0';
  const pctLow = comp.total > 0 ? ((comp.lowP / comp.total) * 100).toFixed(1) : '0.0';

  const axesHtml = STRATEGIC_AXES_DATA.map(
    (item) => `
      <tr>
        <td style="font-weight:bold; vertical-align:top;">${esc(item.axis)}</td>
        <td style="vertical-align:top;">${item.objectives.map((o) => `<div>${esc(o)}</div>`).join('')}</td>
      </tr>
    `
  ).join('');

  const topHtml =
    dataset.topProducts.length > 0
      ? `<p><strong>Productos con ejecución alta (&gt;80%):</strong></p><ol>${dataset.topProducts
          .map(
            (p) =>
              `<li><strong>${esc(p.projName)}</strong> / ${esc(p.spName)} (${p.pct.toFixed(1)}%)</li>`
          )
          .join('')}</ol>`
      : '';

  const buildComplianceSection = (title: string, c: ComplianceStats) => {
    const pH = c.total > 0 ? (((c.highP + c.highNP) / c.total) * 100).toFixed(1) : 'N/A';
    const pM = c.total > 0 ? ((c.medP / c.total) * 100).toFixed(1) : 'N/A';
    const pL = c.total > 0 ? ((c.lowP / c.total) * 100).toFixed(1) : 'N/A';
    return `
      <h3>${esc(title)}</h3>
      <p>Metas programadas: <strong>${c.totalP}</strong> | Metas no previstas: <strong>${c.totalNP}</strong> | Total: <strong>${c.total}</strong></p>
      <table>
        <thead><tr><th>Rango</th><th>Prog.</th><th>No Prog.</th><th>Total</th><th>%</th></tr></thead>
        <tbody>
          <tr><td>85% – 100% (Alto)</td><td>${c.highP}</td><td>${c.highNP}</td><td>${c.highP + c.highNP}</td><td>${pH === 'N/A' ? 'N/A' : `${pH}%`}</td></tr>
          <tr><td>60% – 84% (Medio)</td><td>${c.medP}</td><td>0</td><td>${c.medP}</td><td>${pM === 'N/A' ? 'N/A' : `${pM}%`}</td></tr>
          <tr><td>0% – 59% (Bajo)</td><td>${c.lowP}</td><td>0</td><td>${c.lowP}</td><td>${pL === 'N/A' ? 'N/A' : `${pL}%`}</td></tr>
          <tr><td><strong>TOTALES</strong></td><td><strong>${c.totalP}</strong></td><td><strong>${c.totalNP}</strong></td><td><strong>${c.total}</strong></td><td><strong>100%</strong></td></tr>
        </tbody>
      </table>
    `;
  };

  const buildAreaPerfTable = (subtitle: string, areaNames: string[]) => `
    <h3>${esc(subtitle)}</h3>
    <table>
      <thead><tr><th>Área</th><th>% Ejecución Física</th><th>Desempeño</th><th>Presupuesto Asignado</th><th>Monto Aprobado</th></tr></thead>
      <tbody>
        ${areaNames
          .map((name) => {
            const perf = dataset.areaPerformanceMap[name]?.perf ?? null;
            const meta = getPerformanceLevel(perf);
            const budget = dataset.budgetCrossRef.byArea[name];
            return `<tr>
              <td>${esc(name)}</td>
              <td>${perf !== null ? `${perf.toFixed(2)}%` : 'N/A'}</td>
              <td>${esc(meta.level)}</td>
              <td>${esc(formatCurrencyDop(budget?.assignedBudget || 0))}</td>
              <td>${esc(formatCurrencyDop(budget?.approvedAmount || 0))}</td>
            </tr>`;
          })
          .join('')}
      </tbody>
    </table>
  `;

  const quarterlyTableHtml = dataset.isAnnual
    ? `
      <h2>Comparativa Trimestral (T1 – T4)</h2>
      <table>
        <thead><tr><th>Trimestre</th><th>Proyectos Activos</th><th>Completados</th><th>En Ejecución</th><th>Metas Prog.</th><th>No Previstas</th><th>% Ejecución</th></tr></thead>
        <tbody>
          ${dataset.quarterlyEvolution
            .map(
              (q) => `<tr>
                <td>${esc(q.shortLabel)}</td>
                <td>${q.activeProjects}</td>
                <td>${q.completedProjects}</td>
                <td>${q.inProgressProjects}</td>
                <td>${q.programmedGoals}</td>
                <td>${q.unprogrammedGoals}</td>
                <td>${q.executionPct.toFixed(2)}%</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `
    : '';

  const buildMatricesHtml = (subtitle: string, areaNames: string[]) => {
    const blocks = areaNames
      .map((areaName) => {
        const areaProjects = dataset.projectRows.filter((p) => p.area === areaName);
        if (areaProjects.length === 0) return '';
        const entry = dataset.areaPerformanceMap[areaName];
        const summary = buildAreaSummaryText(areaName, entry, dataset.isAnnual);
        const under = dataset.underperformersByArea[areaName] || [];

        const rowsHtml = areaProjects
          .flatMap((proj) =>
            proj.subProducts.map(
              (sp, idx) => `<tr>
                ${idx === 0 ? `<td rowspan="${proj.subProducts.length}">${esc(proj.name)}</td>` : ''}
                <td>${esc(sp.name || 'N/A')}</td>
                <td>${esc(sp.unitOfMeasure || 'N/A')}</td>
                <td>${sp.annualGoal > 0 ? sp.annualGoal : 'N/A'}</td>
                ${!dataset.isAnnual ? `<td>${sp.programmed}</td><td>${sp.executed}</td>` : ''}
                <td>${dataset.isAnnual ? (sp.annualGoal > 0 ? `${sp.progress.toFixed(1)}%` : 'N/A') : sp.pct !== null ? `${sp.pct.toFixed(1)}%` : 'N/A'}</td>
                <td>${esc(sp.status)}</td>
              </tr>`
            )
          )
          .join('');

        const justHtml =
          under.length > 0
            ? `<p><strong>Justificaciones de Baja Ejecución (&lt;79%):</strong></p><ul>${under
                .map((u) => {
                  const txt = resolveJustificationText(
                    justifications,
                    dataset.tab,
                    u.projectId,
                    u.subProductId
                  );
                  return `<li><strong>${esc(u.projName)}</strong> — ${esc(u.spName)} (${u.pct.toFixed(
                    1
                  )}%): ${esc(txt || 'Sin justificación registrada.')}</li>`;
                })
                .join('')}</ul>`
            : '';

        return `
          <h4>${esc(areaName)}</h4>
          <p>${esc(summary)}</p>
          <table>
            <thead>
              <tr>
                <th>Proyecto / Producto</th>
                <th>Sub-producto</th>
                <th>Ud. Medida</th>
                <th>Meta Anual</th>
                ${!dataset.isAnnual ? '<th>Prog.</th><th>Ejec.</th>' : ''}
                <th>% Ejecución</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          ${justHtml}
        `;
      })
      .filter(Boolean)
      .join('');

    return `<h3>${esc(subtitle)}</h3>${blocks}`;
  };

  return `
    <h1>Informe de Seguimiento del Plan Operativo Anual (POA) ${year}</h1>
    <p><strong>Ministerio de Cultura — Dirección de Planificación y Desarrollo</strong></p>
    <p><strong>Período evaluado:</strong> ${esc(dataset.periodLabel)}</p>

    <h2>1. Resumen Ejecutivo</h2>
    <p>
      Proyectos: <strong>${dataset.summaryKpis.total}</strong> |
      Completados: <strong>${dataset.summaryKpis.completed}</strong> |
      En Ejecución: <strong>${dataset.summaryKpis.inProgress}</strong> |
      Planificados: <strong>${dataset.summaryKpis.planned}</strong> |
      Sin Ejecución: <strong>${dataset.summaryKpis.noProgress}</strong> |
      Ejecución General: <strong>${dataset.summaryKpis.quarterlyExecution.toFixed(2)}%</strong>
    </p>
    <p>
      Durante ${esc(dataset.periodLabel.toLowerCase())}, las áreas misionales y transversales registraron
      <strong>${comp.totalP}</strong> metas programadas y <strong>${comp.totalNP}</strong> metas adicionales
      ejecutadas sin programación previa.
    </p>
    ${topHtml}

    <h2>2. Marco Institucional</h2>
    <p><strong>Misión:</strong> Conducir el Sistema Nacional de Cultura, mediante la formulación y aplicación de políticas públicas, de manera eficiente, participativa, inclusiva y diversa, salvaguardando el patrimonio cultural, las manifestaciones creativas y los derechos culturales.</p>
    <p><strong>Visión:</strong> Ser una institución cohesionada, fortalecida, moderna y eficaz que responda a los desafíos del desarrollo cultural sostenible a través de la participación de todos los sectores con iniciativas innovadoras y creativas.</p>
    <p><strong>Valores:</strong> ${INSTITUTIONAL_VALUES.join(', ')}.</p>

    <h2>3. Ejes Estratégicos</h2>
    <table>
      <thead><tr><th>Ejes Estratégicos</th><th>Objetivos Estratégicos</th></tr></thead>
      <tbody>${axesHtml}</tbody>
    </table>

    <h2>5. Análisis del Cumplimiento del POA</h2>
    ${buildComplianceSection('5.1 Resumen General de Ejecución', comp)}
    <p>
      <strong>Alto (≥85%):</strong> ${pctHigh}% (${comp.highP + comp.highNP} metas).
      <strong>Medio (60%–84%):</strong> ${pctMed}% (${comp.medP} metas).
      <strong>Bajo (&lt;60%):</strong> ${pctLow}% (${comp.lowP} metas).
    </p>
    ${buildComplianceSection('5.2 Áreas Misionales', dataset.missionCompliance)}
    ${buildComplianceSection('5.3 Áreas Transversales', dataset.transversalCompliance)}
    ${quarterlyTableHtml}

    <h2>6. Desempeño Físico y Presupuestario por Área</h2>
    ${buildAreaPerfTable('6.1 Áreas Misionales', dataset.missionAreaNames)}
    ${buildAreaPerfTable('6.2 Áreas Transversales', dataset.transversalAreaNames)}

    <h2>7. Matrices de Actividades por Área</h2>
    ${buildMatricesHtml('7.1 Áreas Misionales', dataset.missionAreaNames)}
    ${buildMatricesHtml('7.2 Áreas Transversales', dataset.transversalAreaNames)}
  `;
}
