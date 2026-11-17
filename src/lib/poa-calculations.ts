import type { PoaMonitoringData, Project, QuarterlyData, SubProduct } from '@/lib/types';

export const MISSION_AREAS: string[] = [
  'Viceministerio de Creatividad y Formación Artística',
  'Viceministerio de Desarrollo e Investigación Cultural',
  'Viceministerio de Identidad Cultural y Ciudadanía',
  'Viceministerio de Industrias Culturales',
  'Viceministerio de Patrimonio Cultural',
  'Viceministerio para la Descentralización y Coordinación Territorial',
  'Comisión Nacional Dominicana para la UNESCO',
  'Dirección de Cultura Dominicana en el Exterior',
];

export function isMissionArea(areaName: string): boolean {
  return MISSION_AREAS.includes(areaName);
}

export const POA_STATUS_OPTIONS: QuarterlyData['status'][] = [
  'Sin Ejecución',
  'Planificado',
  'En Ejecución',
  'Completado',
  'Meta Cumplida',
  'Retrasado',
  'Cancelado',
  'Pospuesto',
  'No Reportado',
];

export const POA_STATUS_BADGE_CLASSES: Record<string, string> = {
  Completado: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'Meta Cumplida': 'bg-teal-100 text-teal-800 border-teal-200',
  'En Ejecución': 'bg-blue-100 text-blue-800 border-blue-200',
  Retrasado: 'bg-amber-100 text-amber-800 border-amber-200',
  Planificado: 'bg-slate-100 text-slate-700 border-slate-200',
  'Sin Ejecución': 'bg-red-100 text-red-800 border-red-200',
  Cancelado: 'bg-gray-100 text-gray-600 border-gray-200',
  Pospuesto: 'bg-purple-100 text-purple-800 border-purple-200',
  'No Reportado': 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

export function getAnnualGoalCompletionQuarter(
  quarters: PoaMonitoringData['quarters'] | undefined,
  annualGoal: number | undefined | null
): 1 | 2 | 3 | 4 | null {
  const goal = Number(annualGoal) || 0;
  if (!quarters || goal <= 0) return null;

  let cumulativeExecuted = 0;
  for (const q of [1, 2, 3, 4] as const) {
    const qKey = String(q) as '1' | '2' | '3' | '4';
    cumulativeExecuted += Number(quarters[qKey]?.executed || 0);
    if (cumulativeExecuted >= goal) {
      return q;
    }
  }
  return null;
}

export function isQuarterClosedByAnnualGoal(
  quarters: PoaMonitoringData['quarters'] | undefined,
  annualGoal: number | undefined | null,
  quarter: 1 | 2 | 3 | 4
): 1 | 2 | 3 | 4 | null {
  const completedInQuarter = getAnnualGoalCompletionQuarter(quarters, annualGoal);
  if (!completedInQuarter || quarter <= completedInQuarter) return null;

  const qKey = String(quarter) as '1' | '2' | '3' | '4';
  const qData = quarters?.[qKey];
  const programmed = Number(qData?.programmed || 0);
  const executed = Number(qData?.executed || 0);

  if (programmed === 0 && executed === 0) {
    return completedInQuarter;
  }
  return null;
}

export type MonitoringDataState = Record<string, PoaMonitoringData['quarters']>;
export type PoaActiveTab = 'overview' | '1' | '2' | '3' | '4';

export interface SubProductProgressInfo {
  id: string;
  name: string;
  progress: number;
  status: QuarterlyData['status'];
  isCountable: boolean;
  annualGoal: number;
}

export interface ProjectProgressInfo extends Project {
  progress: number;
  status: QuarterlyData['status'];
  subProductProgress: SubProductProgressInfo[];
}

export function calculateProjectProgress(
  project: Project,
  monitoringData: MonitoringDataState,
  activeTab: PoaActiveTab
): ProjectProgressInfo {
  const subProducts = project.subProducts?.length
    ? project.subProducts
    : [{ id: 'default', name: 'N/A' } as SubProduct];

  const subProductProgress: SubProductProgressInfo[] = subProducts.map((sp) => {
    const key = `${project.id}-${sp.id}`;
    const data = monitoringData[key];
    if (!data) {
      return {
        id: sp.id,
        name: sp.name,
        progress: 0,
        status: 'Sin Ejecución' as QuarterlyData['status'],
        isCountable: false,
        annualGoal: sp.annualGoal || 0,
      };
    }

    if (activeTab === 'overview') {
      const totalExecuted = (['1', '2', '3', '4'] as const).reduce(
        (sum, q) => sum + Number(data[q]?.executed || 0),
        0
      );
      const annualGoal = sp.annualGoal || 0;

      let progress = 0;
      if (annualGoal > 0) {
        progress = Math.min((totalExecuted / annualGoal) * 100, 100);
      } else if (totalExecuted > 0) {
        progress = 100;
      }

      let latestStatus: QuarterlyData['status'] = 'Sin Ejecución';
      for (const q of ['4', '3', '2', '1'] as const) {
        const quarterStatus = data[q]?.status;
        if (
          quarterStatus &&
          quarterStatus !== 'Sin Ejecución' &&
          quarterStatus !== 'Meta Cumplida'
        ) {
          latestStatus = quarterStatus;
          break;
        }
      }
      if (
        annualGoal > 0 &&
        totalExecuted >= annualGoal &&
        latestStatus !== 'Cancelado' &&
        latestStatus !== 'Pospuesto'
      ) {
        latestStatus = 'Completado';
      }
      return {
        id: sp.id,
        name: sp.name,
        progress,
        status: latestStatus,
        isCountable: true,
        annualGoal,
      };
    } else {
      const quarterKey = activeTab;
      const quarterData = data[quarterKey];
      const programmed = quarterData?.programmed || 0;
      const executed = quarterData?.executed || 0;
      const isCountable = programmed > 0;

      let progress = 0;
      if (programmed > 0) {
        progress = Math.min((executed / programmed) * 100, 100);
      }

      return {
        id: sp.id,
        name: sp.name,
        progress,
        status: quarterData?.status || 'Sin Ejecución',
        isCountable,
        annualGoal: sp.annualGoal || 0,
      };
    }
  });

  const activeSubProducts = subProductProgress.filter(
    (sp) => sp.status !== 'Cancelado' && sp.status !== 'Pospuesto'
  );

  const relevantSubProducts = activeSubProducts.filter((sp) => {
    if (activeTab === 'overview') return sp.annualGoal > 0;
    const quarterData = monitoringData[`${project.id}-${sp.id}`]?.[activeTab];
    return quarterData && quarterData.programmed > 0;
  });

  const totalProgress = relevantSubProducts.reduce((sum, sp) => sum + sp.progress, 0);
  const averageProgress = Math.min(
    relevantSubProducts.length > 0 ? totalProgress / relevantSubProducts.length : 0,
    100
  );

  let projectStatus: QuarterlyData['status'] = 'Sin Ejecución';

  if (subProductProgress.length > 0 && activeSubProducts.length === 0) {
    const allCanceled = subProductProgress.every((sp) => sp.status === 'Cancelado');
    const allPospuesto = subProductProgress.every(
      (sp) => sp.status === 'Pospuesto' || sp.status === 'Cancelado'
    );

    if (allCanceled) {
      projectStatus = 'Cancelado';
    } else if (allPospuesto) {
      projectStatus = 'Pospuesto';
    }
  } else if (averageProgress >= 100) {
    projectStatus = 'Completado';
  } else if (averageProgress > 0) {
    if (activeSubProducts.some((p) => p.status === 'Retrasado')) {
      projectStatus = 'Retrasado';
    } else {
      projectStatus = 'En Ejecución';
    }
  } else if (activeSubProducts.some((p) => p.status === 'Planificado')) {
    projectStatus = 'Planificado';
  }

  return {
    ...project,
    progress: averageProgress,
    status: projectStatus,
    subProductProgress,
  };
}

function escapeCsvCell(value: string | number | undefined | null): string {
  const str = value == null ? '' : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

export function exportCsvWithBom(
  filename: string,
  headers: string[],
  rows: (string | number | undefined | null)[][]
) {
  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const csvContent = '\uFEFF' + csvLines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const esNaturalCollator = new Intl.Collator('es', {
  numeric: true,
  sensitivity: 'base',
});

export function compareNaturalEs(a: string, b: string): number {
  return esNaturalCollator.compare(a, b);
}

