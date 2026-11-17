'use client';

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Download,
  FileText,
  FilterX,
  Inbox,
  LayoutGrid,
  Layers,
  Rows3,
  Search,
  Table2,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDebouncedCallback } from 'use-debounce';
import { useToast } from '@/hooks/use-toast';

import { updatePoaMonitoringData } from '@/lib/data';
import { q1Data, q2Data } from '@/lib/poa-data';
import {
  calculateProjectProgress,
  compareNaturalEs,
  exportCsvWithBom,
  getAnnualGoalCompletionQuarter,
  isMissionArea,
  POA_STATUS_BADGE_CLASSES,
  POA_STATUS_OPTIONS,
  type MonitoringDataState,
  type PoaActiveTab,
} from '@/lib/poa-calculations';
import type {
  AreaDetails,
  PoaMonitoringData,
  Project,
  QuarterlyData,
  SubProduct,
} from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { PoaSummaryCards } from '@/components/poa/poa-summary-cards';
import {
  PoaAreaProgressTable,
  type AreaProgressItem,
} from '@/components/poa/poa-area-progress-table';
import { PoaQuarterTable } from '@/components/poa/poa-quarter-table';
import { PoaChartsPanel } from '@/components/poa/poa-charts-panel';
import { PoaSubProductSheet } from '@/components/poa/poa-subproduct-sheet';
import type { ParsedPoaQuarterUpdate } from '@/components/poa/poa-quarter-import-dialog';

type UndoEntry = {
  key: string;
  projectId: string;
  subProductId: string;
  previousQuarters: PoaMonitoringData['quarters'];
};

type SortConfig = {
  key: 'name' | 'progress';
  direction: 'ascending' | 'descending';
};

interface PoaMonitoringClientProps {
  initialProjects: Project[];
  initialAreas: AreaDetails[];
  initialMonitoringRecords: PoaMonitoringData[];
  selectedYear: number;
  yearFilter: string;
}

function buildInitialMonitoringState(
  projectsForYear: Project[],
  records: PoaMonitoringData[]
): MonitoringDataState {
  const initialData: MonitoringDataState = {};
  const monitoringMap = new Map(
    records.map((d) => [`${d.projectId}-${d.subProductId}`, d.quarters])
  );

  projectsForYear.forEach((project) => {
    const products =
      project.subProducts && project.subProducts.length > 0
        ? project.subProducts
        : [{ id: 'default', name: 'N/A' } as SubProduct];

    products.forEach((sp) => {
      const key = `${project.id}-${sp.id}`;
      if (monitoringMap.has(key)) {
        initialData[key] = monitoringMap.get(key)!;
      } else {
        const q1Key = `${project.name}/${sp.name}`;
        const q1Entry = q1Data[q1Key] || {};
        const q2Key = `${project.name}/${sp.name}`;
        const q2Entry = q2Data[q2Key] || {};

        initialData[key] = {
          '1': { programmed: 0, executed: 0, status: 'Sin Ejecución', ...q1Entry },
          '2': { programmed: 0, executed: 0, status: 'Sin Ejecución', ...q2Entry },
          '3': { programmed: 0, executed: 0, status: 'Sin Ejecución' },
          '4': { programmed: 0, executed: 0, status: 'Sin Ejecución' },
        };
      }
    });
  });

  return initialData;
}

export function PoaMonitoringClient({
  initialProjects,
  initialAreas,
  initialMonitoringRecords,
  selectedYear,
  yearFilter,
}: PoaMonitoringClientProps) {
  const projectsForYear = useMemo(() => {
    return yearFilter === 'all'
      ? initialProjects
      : initialProjects.filter((p) => p.year === selectedYear);
  }, [initialProjects, yearFilter, selectedYear]);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const availableYears = useMemo(() => {
    const years = new Set<number>(
      initialProjects.map((p) => p.year).filter((y): y is number => y != null)
    );
    years.add(selectedYear);
    return Array.from(years).sort((a, b) => b - a);
  }, [initialProjects, selectedYear]);

  const handleYearChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('year', value);
    router.push(`${pathname}?${params.toString()}`);
  };

  const [monitoringData, setMonitoringData] = useState<MonitoringDataState>(() =>
    buildInitialMonitoringState(projectsForYear, initialMonitoringRecords)
  );
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({});
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [onlyWithQuarterActivity, setOnlyWithQuarterActivity] = useState(false);
  const [onlyPendingInQuarter, setOnlyPendingInQuarter] = useState(false);
  const [onlyMissingObservation, setOnlyMissingObservation] = useState(false);
  const [overviewViewMode, setOverviewViewMode] = useState<'summary' | 'matrix'>('summary');
  const [groupByArea, setGroupByArea] = useState(false);
  const [compactMode, setCompactMode] = useState(false);
  const [sheetTarget, setSheetTarget] = useState<{
    projectId: string;
    subProductId: string;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<PoaActiveTab>('overview');
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: 'name',
    direction: 'ascending',
  });
  const [isAreaProgressOpen, setIsAreaProgressOpen] = useState(false);

  const { toast } = useToast();
  const pendingTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const pendingPayloadsRef = useRef<Map<string, Omit<PoaMonitoringData, 'id'>>>(new Map());
  const undoStackRef = useRef<UndoEntry[][]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const monitoringDataRef = useRef<MonitoringDataState>(monitoringData);
  monitoringDataRef.current = monitoringData;

  const flushPendingSaves = useCallback(() => {
    pendingTimersRef.current.forEach((timer) => clearTimeout(timer));
    pendingTimersRef.current.clear();

    const payloads = Array.from(pendingPayloadsRef.current.values());
    pendingPayloadsRef.current.clear();
    payloads.forEach((payload) => {
      void updatePoaMonitoringData(payload).catch(() => {
        toast({
          variant: 'destructive',
          title: 'Error al guardar cambios del POA',
          description: 'No se pudo sincronizar una modificación pendiente. Revise su conexión.',
        });
      });
    });
  }, [toast]);

  useEffect(() => {
    const initial = buildInitialMonitoringState(projectsForYear, initialMonitoringRecords);
    monitoringDataRef.current = initial;
    setMonitoringData(initial);
  }, [projectsForYear, initialMonitoringRecords]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      flushPendingSaves();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      flushPendingSaves();
    };
  }, [flushPendingSaves]);

  const handleDebouncedSearch = useDebouncedCallback((value: string) => {
    setSearchQuery(value);
  }, 250);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    handleDebouncedSearch(value);
  };

  const scheduleRowSave = useCallback(
    (projectId: string, subProductId: string, updatedQuarters: PoaMonitoringData['quarters']) => {
      const rowKey = `${projectId}-${subProductId}`;
      const existingTimer = pendingTimersRef.current.get(rowKey);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }

      const payload: Omit<PoaMonitoringData, 'id'> = {
        projectId,
        subProductId,
        year: selectedYear,
        quarters: updatedQuarters,
      };
      pendingPayloadsRef.current.set(rowKey, payload);

      const timer = setTimeout(async () => {
        pendingTimersRef.current.delete(rowKey);
        const latestPayload = pendingPayloadsRef.current.get(rowKey);
        pendingPayloadsRef.current.delete(rowKey);
        if (latestPayload) {
          try {
            await updatePoaMonitoringData(latestPayload);
          } catch {
            toast({
              variant: 'destructive',
              title: 'No se pudo guardar el avance',
              description: 'Ocurrió un error al persistir los cambios del trimestre.',
            });
          }
        }
      }, 500);

      pendingTimersRef.current.set(rowKey, timer);
    },
    [selectedYear, toast]
  );

  const pushUndoBatch = useCallback((entries: UndoEntry[]) => {
    if (entries.length === 0) return;
    undoStackRef.current = [...undoStackRef.current.slice(-19), entries];
    setCanUndo(true);
  }, []);

  const handleUndo = useCallback(() => {
    const batch = undoStackRef.current.pop();
    if (!batch || batch.length === 0) {
      setCanUndo(false);
      return;
    }
    setCanUndo(undoStackRef.current.length > 0);

    const next = { ...monitoringDataRef.current };
    batch.forEach(({ key, projectId, subProductId, previousQuarters }) => {
      next[key] = previousQuarters;
      scheduleRowSave(projectId, subProductId, previousQuarters);
    });
    monitoringDataRef.current = next;
    setMonitoringData(next);

    toast({
      title: 'Cambio deshecho',
      description: 'Se restauró el valor anterior del monitoreo.',
    });
  }, [scheduleRowSave, toast]);

  const handleMonitoringDataChange = useCallback(
    (
      projectId: string,
      subProductId: string,
      quarter: number,
      field: keyof QuarterlyData,
      value: string | number
    ) => {
      const key = `${projectId}-${subProductId}`;
      const qStr = quarter.toString() as '1' | '2' | '3' | '4';
      const prev = monitoringDataRef.current;

      const currentQuarters = prev[key] || {
        '1': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
        '2': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
        '3': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
        '4': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
      };

      const currentQ = currentQuarters[qStr] || {
        programmed: 0,
        executed: 0,
        status: 'Sin Ejecución' as const,
        observation: '',
      };

      const nextQ: QuarterlyData = {
        ...currentQ,
        [field]: value,
      };

      if (field === 'programmed' || field === 'executed') {
        const isManualException =
          currentQ.status === 'Cancelado' ||
          currentQ.status === 'Pospuesto' ||
          currentQ.status === 'Retrasado';
        if (!isManualException) {
          const prog = Number(nextQ.programmed) || 0;
          const exec = Number(nextQ.executed) || 0;
          if (prog > 0 && exec >= prog) {
            nextQ.status = 'Completado';
          } else if (exec > 0) {
            nextQ.status = 'En Ejecución';
          } else if (prog > 0) {
            nextQ.status = 'Planificado';
          } else {
            nextQ.status = 'Sin Ejecución';
          }
        }
      }

      const updatedQuarters: PoaMonitoringData['quarters'] = {
        ...currentQuarters,
        [qStr]: nextQ,
      };

      const nextState = { ...prev, [key]: updatedQuarters };
      monitoringDataRef.current = nextState;
      setMonitoringData(nextState);
      pushUndoBatch([{ key, projectId, subProductId, previousQuarters: currentQuarters }]);
      scheduleRowSave(projectId, subProductId, updatedQuarters);
    },
    [pushUndoBatch, scheduleRowSave]
  );

  const handleQuickCompleteRows = useCallback(
    (
      quarter: number,
      targets: Array<{ projectId: string; subProductId: string; programmed: number }>
    ) => {
      if (targets.length === 0) return;
      const qStr = quarter.toString() as '1' | '2' | '3' | '4';
      const nextState = { ...monitoringDataRef.current };
      const undoEntries: UndoEntry[] = [];

      targets.forEach(({ projectId, subProductId, programmed }) => {
        const key = `${projectId}-${subProductId}`;
        const currentQuarters = nextState[key] || {
          '1': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
          '2': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
          '3': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
          '4': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
        };
        undoEntries.push({
          key,
          projectId,
          subProductId,
          previousQuarters: currentQuarters,
        });
        const currentQ = currentQuarters[qStr] || {
          programmed: 0,
          executed: 0,
          status: 'Sin Ejecución' as const,
          observation: '',
        };

        const isManualException =
          currentQ.status === 'Cancelado' ||
          currentQ.status === 'Pospuesto' ||
          currentQ.status === 'Retrasado';

        const nextQ: QuarterlyData = {
          ...currentQ,
          executed: programmed,
          status: isManualException ? currentQ.status : 'Completado',
        };

        const updatedQuarters: PoaMonitoringData['quarters'] = {
          ...currentQuarters,
          [qStr]: nextQ,
        };

        nextState[key] = updatedQuarters;
        scheduleRowSave(projectId, subProductId, updatedQuarters);
      });

      monitoringDataRef.current = nextState;
      setMonitoringData(nextState);
      pushUndoBatch(undoEntries);

      if (targets.length > 1) {
        toast({
          title: 'Metas actualizadas',
          description: `Se igualó lo ejecutado a lo programado en ${targets.length} sub-producto(s) del Trimestre ${quarter}.`,
        });
      }
    },
    [pushUndoBatch, scheduleRowSave, toast]
  );

  const handleMarkClosedCompletedRows = useCallback(
    (quarter: number, targets: Array<{ projectId: string; subProductId: string }>) => {
      if (targets.length === 0) return;
      const qStr = quarter.toString() as '1' | '2' | '3' | '4';
      const nextState = { ...monitoringDataRef.current };
      const undoEntries: UndoEntry[] = [];

      targets.forEach(({ projectId, subProductId }) => {
        const key = `${projectId}-${subProductId}`;
        const currentQuarters = nextState[key] || {
          '1': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
          '2': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
          '3': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
          '4': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
        };
        undoEntries.push({
          key,
          projectId,
          subProductId,
          previousQuarters: currentQuarters,
        });
        const currentQ = currentQuarters[qStr] || {
          programmed: 0,
          executed: 0,
          status: 'Sin Ejecución' as const,
          observation: '',
        };

        const updatedQuarters: PoaMonitoringData['quarters'] = {
          ...currentQuarters,
          [qStr]: {
            ...currentQ,
            status: 'Meta Cumplida',
          },
        };

        nextState[key] = updatedQuarters;
        scheduleRowSave(projectId, subProductId, updatedQuarters);
      });

      monitoringDataRef.current = nextState;
      setMonitoringData(nextState);
      pushUndoBatch(undoEntries);

      toast({
        title: 'Estado actualizado a Meta Cumplida',
        description: `Se marcaron ${targets.length} sub-producto(s) cerrado(s) en el Trimestre ${quarter}.`,
      });
    },
    [pushUndoBatch, scheduleRowSave, toast]
  );

  const handleCopyFromPreviousQuarter = useCallback(
    (
      quarter: number,
      targets: Array<{ projectId: string; subProductId: string; programmed: number }>
    ) => {
      if (targets.length === 0) return;
      const qStr = quarter.toString() as '1' | '2' | '3' | '4';
      const nextState = { ...monitoringDataRef.current };
      const undoEntries: UndoEntry[] = [];

      targets.forEach(({ projectId, subProductId, programmed }) => {
        const key = `${projectId}-${subProductId}`;
        const currentQuarters = nextState[key] || {
          '1': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
          '2': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
          '3': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
          '4': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
        };
        undoEntries.push({
          key,
          projectId,
          subProductId,
          previousQuarters: currentQuarters,
        });
        const currentQ = currentQuarters[qStr] || {
          programmed: 0,
          executed: 0,
          status: 'Sin Ejecución' as const,
          observation: '',
        };

        const isManualException =
          currentQ.status === 'Cancelado' ||
          currentQ.status === 'Pospuesto' ||
          currentQ.status === 'Retrasado';
        const exec = Number(currentQ.executed) || 0;
        const nextStatus = isManualException
          ? currentQ.status
          : exec >= programmed
            ? 'Completado'
            : exec > 0
              ? 'En Ejecución'
              : 'Planificado';

        const updatedQuarters: PoaMonitoringData['quarters'] = {
          ...currentQuarters,
          [qStr]: {
            ...currentQ,
            programmed,
            status: nextStatus,
          },
        };

        nextState[key] = updatedQuarters;
        scheduleRowSave(projectId, subProductId, updatedQuarters);
      });

      monitoringDataRef.current = nextState;
      setMonitoringData(nextState);
      pushUndoBatch(undoEntries);

      toast({
        title: 'Programación copiada',
        description: `Se copiaron las metas programadas del trimestre anterior en ${targets.length} fila(s).`,
      });
    },
    [pushUndoBatch, scheduleRowSave, toast]
  );

  const handleBulkImportQuarter = useCallback(
    (quarter: number, updates: ParsedPoaQuarterUpdate[]) => {
      if (updates.length === 0) return;
      const qStr = quarter.toString() as '1' | '2' | '3' | '4';
      const nextState = { ...monitoringDataRef.current };
      const undoEntries: UndoEntry[] = [];

      updates.forEach(({ projectId, subProductId, programmed, executed, observation }) => {
        const key = `${projectId}-${subProductId}`;
        const currentQuarters = nextState[key] || {
          '1': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
          '2': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
          '3': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
          '4': { programmed: 0, executed: 0, status: 'Sin Ejecución' as const, observation: '' },
        };
        undoEntries.push({
          key,
          projectId,
          subProductId,
          previousQuarters: currentQuarters,
        });
        const currentQ = currentQuarters[qStr] || {
          programmed: 0,
          executed: 0,
          status: 'Sin Ejecución' as const,
          observation: '',
        };

        const nextProg = programmed !== undefined ? programmed : Number(currentQ.programmed) || 0;
        const nextExec = executed !== undefined ? executed : Number(currentQ.executed) || 0;
        const isManualException =
          currentQ.status === 'Cancelado' ||
          currentQ.status === 'Pospuesto' ||
          currentQ.status === 'Retrasado';
        const nextStatus = isManualException
          ? currentQ.status
          : nextProg > 0 && nextExec >= nextProg
            ? 'Completado'
            : nextExec > 0
              ? 'En Ejecución'
              : nextProg > 0
                ? 'Planificado'
                : 'Sin Ejecución';

        const updatedQuarters: PoaMonitoringData['quarters'] = {
          ...currentQuarters,
          [qStr]: {
            ...currentQ,
            programmed: nextProg,
            executed: nextExec,
            status: nextStatus,
            observation: observation !== undefined ? observation : currentQ.observation,
          },
        };

        nextState[key] = updatedQuarters;
        scheduleRowSave(projectId, subProductId, updatedQuarters);
      });

      monitoringDataRef.current = nextState;
      setMonitoringData(nextState);
      pushUndoBatch(undoEntries);

      toast({
        title: 'Importación aplicada',
        description: `Se actualizaron ${updates.length} sub-producto(s) en el Trimestre ${quarter}.`,
      });
    },
    [pushUndoBatch, scheduleRowSave, toast]
  );

  const filteredProjects = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return projectsForYear
      .filter((project) => {
        const areaMatch = areaFilter === 'all' || project.area === areaFilter;
        const typeMatch =
          typeFilter === 'all' ||
          (typeFilter === 'misionales' && isMissionArea(project.area)) ||
          (typeFilter === 'transversales' && !isMissionArea(project.area));
        const searchMatch =
          !normalizedQuery ||
          project.name.toLowerCase().includes(normalizedQuery) ||
          project.subProducts?.some((sp) => sp.name.toLowerCase().includes(normalizedQuery));
        return areaMatch && typeMatch && searchMatch;
      })
      .sort((a, b) => compareNaturalEs(a.name, b.name));
  }, [projectsForYear, areaFilter, typeFilter, searchQuery]);

  const projectProgressData = useMemo(() => {
    return filteredProjects.map((project) =>
      calculateProjectProgress(project, monitoringData, activeTab)
    );
  }, [filteredProjects, monitoringData, activeTab]);

  const sortedProjectProgress = useMemo(() => {
    const sortableItems =
      statusFilter === 'all'
        ? [...projectProgressData]
        : projectProgressData.filter((p) => p.status === statusFilter);
    sortableItems.sort((a, b) => {
      const factor = sortConfig.direction === 'ascending' ? 1 : -1;
      if (sortConfig.key === 'name') {
        return compareNaturalEs(a.name, b.name) * factor;
      }
      const diff = a.progress - b.progress;
      if (diff !== 0) return diff * factor;
      return compareNaturalEs(a.name, b.name);
    });
    return sortableItems;
  }, [projectProgressData, sortConfig, statusFilter]);

  const requestSort = (key: SortConfig['key']) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const toggleProjectExpansion = (projectId: string) => {
    setExpandedProjects((prev) => ({ ...prev, [projectId]: !prev[projectId] }));
  };

  const expandableProjectIds = useMemo(() => {
    return sortedProjectProgress
      .filter(
        (project) =>
          project.subProducts &&
          project.subProducts.length > 0 &&
          !(project.subProducts.length === 1 && project.subProducts[0].name === 'N/A')
      )
      .map((project) => project.id);
  }, [sortedProjectProgress]);

  const allExpanded =
    expandableProjectIds.length > 0 &&
    expandableProjectIds.every((id) => Boolean(expandedProjects[id]));

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedProjects({});
    } else {
      const next: Record<string, boolean> = {};
      expandableProjectIds.forEach((id) => {
        next[id] = true;
      });
      setExpandedProjects(next);
    }
  };

  const summaryStats = useMemo(() => {
    const stats = {
      totalProjects: 0,
      completedProjects: 0,
      inProgressProjects: 0,
      plannedProjects: 0,
      delayedProjects: 0,
      canceledProjects: 0,
      postponedProjects: 0,
      noProgressProjects: 0,
      overallProgress: 0,
    };

    const relevantProjects = projectProgressData.filter((p) => {
      if (activeTab === 'overview') return true;
      return p.subProductProgress.some((sp) => {
        const quarterData = monitoringData[`${p.id}-${sp.id}`]?.[activeTab];
        return quarterData && (quarterData.programmed > 0 || quarterData.executed > 0);
      });
    });

    if (relevantProjects.length === 0) return stats;

    stats.totalProjects = relevantProjects.length;

    relevantProjects.forEach((p) => {
      switch (p.status) {
        case 'Completado':
          stats.completedProjects++;
          break;
        case 'En Ejecución':
          stats.inProgressProjects++;
          break;
        case 'Planificado':
          stats.plannedProjects++;
          break;
        case 'Retrasado':
          stats.delayedProjects++;
          break;
        case 'Cancelado':
          stats.canceledProjects++;
          break;
        case 'Pospuesto':
          stats.postponedProjects++;
          break;
        case 'Sin Ejecución':
          stats.noProgressProjects++;
          break;
      }
    });

    const activeProjectsForProgress = relevantProjects.filter(
      (p) => p.status !== 'Cancelado' && p.status !== 'Pospuesto'
    );

    if (activeProjectsForProgress.length > 0) {
      const totalProgressSum = activeProjectsForProgress.reduce((sum, p) => sum + p.progress, 0);
      stats.overallProgress = Math.min(totalProgressSum / activeProjectsForProgress.length, 100);
    }

    return stats;
  }, [projectProgressData, activeTab, monitoringData]);

  const summaryGoals = useMemo(() => {
    let programmedCount = 0;
    let unprogrammedCount = 0;

    filteredProjects.forEach((project) => {
      const subProducts =
        project.subProducts && project.subProducts.length > 0
          ? project.subProducts
          : [{ id: 'default', name: 'N/A' } as SubProduct];

      subProducts.forEach((sp) => {
        const key = `${project.id}-${sp.id}`;
        const data = monitoringData[key];
        if (!data) return;

        if (activeTab === 'overview') {
          const hasProgramming = (['1', '2', '3', '4'] as const).some(
            (q) => (data[q]?.programmed || 0) > 0
          );
          const hasExecution = (['1', '2', '3', '4'] as const).some(
            (q) => (data[q]?.executed || 0) > 0
          );

          if (hasProgramming) {
            programmedCount++;
          } else if (hasExecution) {
            unprogrammedCount++;
          }
        } else {
          const quarterData = data[activeTab];
          if (quarterData) {
            if (quarterData.programmed > 0) {
              programmedCount++;
            } else if (quarterData.executed > 0) {
              unprogrammedCount++;
            }
          }
        }
      });
    });

    return { programmed: programmedCount, unprogrammed: unprogrammedCount };
  }, [filteredProjects, monitoringData, activeTab]);

  const areaProgressData = useMemo<AreaProgressItem[]>(() => {
    if (!projectProgressData.length) return [];

    const projectsByArea: Record<string, typeof projectProgressData> = {};
    projectProgressData.forEach((p) => {
      if (!projectsByArea[p.area]) {
        projectsByArea[p.area] = [];
      }
      projectsByArea[p.area].push(p);
    });

    return initialAreas
      .map((areaDetail): AreaProgressItem | null => {
        const areaName = areaDetail.name;
        const areaProjects = projectsByArea[areaName] || [];
        if (areaProjects.length === 0) return null;

        const activeProjects = areaProjects.filter(
          (p) => p.status !== 'Cancelado' && p.status !== 'Pospuesto'
        );

        const totalProgress = activeProjects.reduce((sum, p) => sum + p.progress, 0);
        const averageProgress = Math.min(
          activeProjects.length > 0 ? totalProgress / activeProjects.length : 0,
          100
        );

        return {
          name: areaName,
          progress: averageProgress,
          totalProjects: areaProjects.length,
          completedProjects: areaProjects.filter((p) => p.status === 'Completado').length,
          inProgressProjects: areaProjects.filter((p) => p.status === 'En Ejecución').length,
          delayedProjects: areaProjects.filter((p) => p.status === 'Retrasado').length,
          plannedProjects: areaProjects.filter((p) => p.status === 'Planificado').length,
          noProgressProjects: areaProjects.filter((p) => p.status === 'Sin Ejecución').length,
        };
      })
      .filter((area): area is AreaProgressItem => area !== null)
      .sort((a, b) => b.progress - a.progress);
  }, [projectProgressData, initialAreas]);

  const filtersAreActive =
    areaFilter !== 'all' ||
    searchInput !== '' ||
    typeFilter !== 'all' ||
    statusFilter !== 'all';

  const handleExport = () => {
    const filename = `monitoreo_poa_${
      activeTab === 'overview' ? 'general' : `trimestre_${activeTab}`
    }_${yearFilter}.csv`;

    if (activeTab === 'overview') {
      const headers = ['Proyecto', 'Sub-Producto', 'Meta Anual', 'Unidad de Medida', '% Ejecución'];
      const rows: (string | number)[][] = [];

      sortedProjectProgress.forEach((project) => {
        if (
          project.subProducts &&
          project.subProducts.length > 0 &&
          !(project.subProducts.length === 1 && project.subProducts[0].name === 'N/A')
        ) {
          project.subProducts.forEach((sp) => {
            const progressInfo = project.subProductProgress.find((p) => p.id === sp.id);
            rows.push([
              project.name,
              sp.name || 'N/A',
              sp.annualGoal || 'N/A',
              sp.unitOfMeasure || 'N/A',
              `${progressInfo ? progressInfo.progress.toFixed(2) : '0.00'}%`,
            ]);
          });
        } else {
          rows.push([
            project.name,
            'N/A',
            project.subProductProgress[0]?.annualGoal || 'N/A',
            'N/A',
            `${project.progress.toFixed(2)}%`,
          ]);
        }
      });

      exportCsvWithBom(filename, headers, rows);
    } else {
      const headers = [
        'Proyecto',
        'Sub-Producto',
        'Unidad de Medida',
        'Meta Anual',
        'Metas Programadas',
        'Metas Ejecutadas',
        '% Ejecución',
        'Estado',
        'Observación',
        'Evidencia',
      ];
      const rows: (string | number)[][] = [];

      filteredProjects.forEach((project) => {
        const subProducts =
          project.subProducts && project.subProducts.length > 0
            ? project.subProducts
            : [{ id: 'default', name: 'N/A' } as SubProduct];

        subProducts.forEach((sp) => {
          const key = `${project.id}-${sp.id}`;
          const data = monitoringData[key]?.[activeTab] || {
            programmed: 0,
            executed: 0,
            status: 'Sin Ejecución',
            observation: '',
            evidenceUrl: '',
          };

          let executionPercentage = 'N/A';
          if (data.programmed > 0) {
            executionPercentage = `${Math.min(
              (data.executed / data.programmed) * 100,
              100
            ).toFixed(2)}%`;
          } else if (data.executed > 0) {
            executionPercentage = '100.00%';
          }

          rows.push([
            project.name,
            sp.name || 'N/A',
            sp.unitOfMeasure || 'N/A',
            sp.annualGoal || 'N/A',
            data.programmed,
            data.executed,
            executionPercentage,
            data.status,
            data.observation || '',
            data.evidenceUrl || '',
          ]);
        });
      });

      exportCsvWithBom(filename, headers, rows);
    }
  };

  const handleAreaExport = () => {
    const headers = [
      'Área',
      'Progreso General',
      'Total Proyectos',
      'Completados',
      'En Ejecución',
      'Planificados',
      'Retrasados',
      'Sin Ejecución',
    ];
    const rows = areaProgressData.map((area) => [
      area.name,
      `${area.progress.toFixed(2)}%`,
      area.totalProjects,
      area.completedProjects,
      area.inProgressProjects,
      area.plannedProjects,
      area.delayedProjects,
      area.noProgressProjects,
    ]);
    exportCsvWithBom(
      `progreso_por_area_${yearFilter === 'all' ? 'todos' : yearFilter}.csv`,
      headers,
      rows
    );
  };

  const SortableHeader = ({
    column,
    label,
    className,
  }: {
    column: SortConfig['key'];
    label: string;
    className?: string;
  }) => (
    <Button variant="ghost" onClick={() => requestSort(column)} className={cn('px-1', className)}>
      {label}
      <ArrowUpDown
        className={cn(
          'ml-2 h-4 w-4',
          sortConfig.key === column ? 'text-foreground' : 'text-muted-foreground/50'
        )}
      />
    </Button>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-artifex text-2xl font-bold tracking-tight">
            Monitoreo de POA ({yearFilter === 'all' ? 'Todos los Años' : yearFilter})
          </h1>
          <p className="text-muted-foreground">
            Seguimiento y evaluación del Plan Operativo Anual.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={yearFilter} onValueChange={handleYearChange}>
            <SelectTrigger className="w-[155px] bg-background">
              <SelectValue placeholder="Ejercicio" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los Años</SelectItem>
              {availableYears.map((yr) => (
                <SelectItem key={yr} value={String(yr)}>
                  Ejercicio {yr}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button asChild>
            <Link
              href={
                yearFilter === '2026'
                  ? '/poa-monitoring/report-2026'
                  : `/poa-monitoring/report?year=${yearFilter}`
              }
            >
              <FileText className="mr-2 h-4 w-4" />
              Ver Informe{yearFilter === '2026' ? ' 2026' : ''}
            </Link>
          </Button>
        </div>
      </div>

      <PoaSummaryCards
        summaryStats={summaryStats}
        summaryGoals={summaryGoals}
        activeTab={activeTab}
        activeStatusFilter={statusFilter}
        onStatusSelect={setStatusFilter}
      />

      <PoaAreaProgressTable
        areaProgressData={areaProgressData}
        isOpen={isAreaProgressOpen}
        onOpenChange={setIsAreaProgressOpen}
        onExport={handleAreaExport}
        selectedArea={areaFilter}
        onSelectArea={setAreaFilter}
      />

      <Card>
        <CardHeader>
          <CardTitle>Progreso de Proyectos</CardTitle>
          <CardDescription>
            Filtre y registre el progreso trimestral y anual de cada proyecto y sus sub-productos.
          </CardDescription>
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2 w-full pt-4">
            <Select value={areaFilter} onValueChange={setAreaFilter}>
              <SelectTrigger className="w-full lg:w-[220px]">
                <SelectValue placeholder="Filtrar por área" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las Áreas</SelectItem>
                {initialAreas.map((area) => (
                  <SelectItem key={area.id} value={area.name}>
                    {area.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full lg:w-[190px]">
                <SelectValue placeholder="Filtrar por tipo de área" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los Tipos</SelectItem>
                <SelectItem value="misionales">Áreas Misionales</SelectItem>
                <SelectItem value="transversales">Áreas Transversales</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full lg:w-[180px]">
                <SelectValue placeholder="Filtrar por estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los Estados</SelectItem>
                {POA_STATUS_OPTIONS.map((statusOption) => (
                  <SelectItem key={statusOption} value={statusOption}>
                    {statusOption}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="relative flex-grow w-full">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                value={searchInput}
                placeholder="Buscar por proyecto o subproducto..."
                className="pl-8 w-full"
                onChange={(e) => handleSearchChange(e.target.value)}
              />
            </div>
            {filtersAreActive && (
              <Button
                variant="ghost"
                onClick={() => {
                  setAreaFilter('all');
                  setTypeFilter('all');
                  setStatusFilter('all');
                  setSearchInput('');
                  setSearchQuery('');
                }}
              >
                <FilterX className="mr-2 h-4 w-4" />
                Limpiar
              </Button>
            )}
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Exportar CSV
            </Button>
          </div>

          {filtersAreActive && (
            <div className="flex flex-wrap items-center gap-2 pt-3">
              <span className="text-xs text-muted-foreground">Filtros activos:</span>
              {areaFilter !== 'all' && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="h-6 px-2 text-xs gap-1"
                  onClick={() => setAreaFilter('all')}
                >
                  Área: {areaFilter}
                  <X className="h-3 w-3" />
                </Button>
              )}
              {typeFilter !== 'all' && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="h-6 px-2 text-xs gap-1"
                  onClick={() => setTypeFilter('all')}
                >
                  Tipo: {typeFilter === 'misionales' ? 'Misionales' : 'Transversales'}
                  <X className="h-3 w-3" />
                </Button>
              )}
              {statusFilter !== 'all' && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="h-6 px-2 text-xs gap-1"
                  onClick={() => setStatusFilter('all')}
                >
                  Estado: {statusFilter}
                  <X className="h-3 w-3" />
                </Button>
              )}
              {searchQuery && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="h-6 px-2 text-xs gap-1"
                  onClick={() => {
                    setSearchInput('');
                    setSearchQuery('');
                  }}
                >
                  Búsqueda: {searchQuery}
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
          )}
        </CardHeader>
        <CardContent>
          <Tabs
            defaultValue="overview"
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as PoaActiveTab)}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <TabsList className="w-full md:w-auto grid grid-cols-5">
                <TabsTrigger value="overview">General</TabsTrigger>
                <TabsTrigger value="1">Trimestre 1</TabsTrigger>
                <TabsTrigger value="2">Trimestre 2</TabsTrigger>
                <TabsTrigger value="3">Trimestre 3</TabsTrigger>
                <TabsTrigger value="4">Trimestre 4</TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-2 flex-wrap justify-end">
                <Button
                  type="button"
                  variant={groupByArea ? 'secondary' : 'outline'}
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => setGroupByArea((v) => !v)}
                >
                  <Layers className="mr-1.5 h-3.5 w-3.5" />
                  Agrupar por Área
                </Button>
                <Button
                  type="button"
                  variant={compactMode ? 'secondary' : 'outline'}
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => setCompactMode((v) => !v)}
                >
                  <Rows3 className="mr-1.5 h-3.5 w-3.5" />
                  Vista compacta
                </Button>
              </div>
            </div>

            <TabsContent value="overview" className="mt-4 space-y-4">
              <PoaChartsPanel projectProgressData={projectProgressData} />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center rounded-md border p-0.5 bg-muted/30">
                  <Button
                    type="button"
                    variant={overviewViewMode === 'summary' ? 'secondary' : 'ghost'}
                    size="sm"
                    className="h-7 text-xs px-2.5"
                    onClick={() => setOverviewViewMode('summary')}
                  >
                    <LayoutGrid className="mr-1.5 h-3.5 w-3.5" />
                    Resumen
                  </Button>
                  <Button
                    type="button"
                    variant={overviewViewMode === 'matrix' ? 'secondary' : 'ghost'}
                    size="sm"
                    className="h-7 text-xs px-2.5"
                    onClick={() => setOverviewViewMode('matrix')}
                  >
                    <Table2 className="mr-1.5 h-3.5 w-3.5" />
                    Matriz T1–T4
                  </Button>
                </div>

                {overviewViewMode === 'summary' && expandableProjectIds.length > 0 && (
                  <Button variant="outline" size="sm" onClick={toggleExpandAll}>
                    {allExpanded ? (
                      <>
                        <ChevronsDownUp className="mr-2 h-4 w-4" />
                        Contraer todo
                      </>
                    ) : (
                      <>
                        <ChevronsUpDown className="mr-2 h-4 w-4" />
                        Expandir todo
                      </>
                    )}
                  </Button>
                )}
              </div>

              {overviewViewMode === 'summary' ? (
                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 hover:bg-muted/30">
                        <TableHead className="w-[50px]" />
                        <TableHead>
                          <SortableHeader column="name" label="Proyecto" />
                        </TableHead>
                        <TableHead className="w-[150px]">Estado</TableHead>
                        <TableHead className="text-right w-[220px]">
                          <SortableHeader column="progress" label="% Avance" className="justify-end" />
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(groupByArea
                        ? [...sortedProjectProgress].sort((a, b) => compareNaturalEs(a.area, b.area))
                        : sortedProjectProgress
                      ).map((project, idx, arr) => {
                        const prevProj = idx > 0 ? arr[idx - 1] : null;
                        const isNewArea =
                          groupByArea && (!prevProj || prevProj.area !== project.area);
                        const rowPad = compactMode ? 'py-2 px-4' : undefined;

                        return (
                          <Fragment key={project.id}>
                            {isNewArea && (
                              <TableRow className="bg-muted/60 hover:bg-muted/60">
                                <TableCell colSpan={4} className="py-2 px-4 text-xs font-semibold">
                                  {project.area}
                                </TableCell>
                              </TableRow>
                            )}
                            <TableRow className="even:bg-muted/20 hover:bg-muted/40 transition-colors">
                              <TableCell className={rowPad}>
                                {project.subProducts &&
                                  project.subProducts.length > 0 &&
                                  !(
                                    project.subProducts.length === 1 &&
                                    project.subProducts[0].name === 'N/A'
                                  ) && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => toggleProjectExpansion(project.id)}
                                    >
                                      {expandedProjects[project.id] ? (
                                        <ChevronDown className="h-4 w-4" />
                                      ) : (
                                        <ChevronRight className="h-4 w-4" />
                                      )}
                                    </Button>
                                  )}
                              </TableCell>
                              <TableCell className={cn('font-medium', rowPad)}>
                                <div>{project.name}</div>
                                {!groupByArea && (
                                  <div className="text-xs font-normal text-muted-foreground mt-0.5">
                                    {project.area}
                                  </div>
                                )}
                              </TableCell>
                              <TableCell className={rowPad}>
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    'whitespace-nowrap text-xs',
                                    POA_STATUS_BADGE_CLASSES[project.status] || ''
                                  )}
                                >
                                  {project.status}
                                </Badge>
                              </TableCell>
                              <TableCell className={cn('text-right tabular-nums font-medium', rowPad)}>
                                <div className="flex items-center justify-end gap-2">
                                  <span>{project.progress.toFixed(2)}%</span>
                                  <Progress value={project.progress} className="w-20 h-2" />
                                </div>
                              </TableCell>
                            </TableRow>
                            {expandedProjects[project.id] &&
                              project.subProductProgress &&
                              project.subProductProgress.length > 0 && (
                                <TableRow className="hover:bg-transparent">
                                  <TableCell colSpan={4} className="p-0">
                                    <div className="p-4 bg-muted/40 border-y">
                                      <div className="rounded-md border bg-background">
                                        <Table>
                                          <TableHeader>
                                            <TableRow className="bg-muted/30 hover:bg-muted/30">
                                              <TableHead>Sub-Producto (clic para editar T1–T4)</TableHead>
                                              <TableHead>Meta Anual</TableHead>
                                              <TableHead>Unidad de Medida</TableHead>
                                              <TableHead>Estado</TableHead>
                                              <TableHead className="text-right w-[200px]">
                                                % Avance
                                              </TableHead>
                                            </TableRow>
                                          </TableHeader>
                                          <TableBody>
                                            {(project.subProducts || []).map((sp, index) => {
                                              const progressInfo = project.subProductProgress.find(
                                                (p) => p.id === sp.id
                                              );
                                              const spProgress = progressInfo
                                                ? progressInfo.progress
                                                : 0;
                                              const spStatus =
                                                progressInfo?.status || 'Sin Ejecución';
                                              return (
                                                <TableRow
                                                  key={sp.id || index}
                                                  onClick={() =>
                                                    setSheetTarget({
                                                      projectId: project.id,
                                                      subProductId: sp.id,
                                                    })
                                                  }
                                                  className="even:bg-muted/20 hover:bg-primary/5 cursor-pointer"
                                                >
                                                  <TableCell className="font-medium text-primary/90 hover:underline">
                                                    {sp.name || 'N/A'}
                                                  </TableCell>
                                                  <TableCell className="tabular-nums">
                                                    {sp.annualGoal || 'N/A'}
                                                  </TableCell>
                                                  <TableCell>{sp.unitOfMeasure || 'N/A'}</TableCell>
                                                  <TableCell>
                                                    <Badge
                                                      variant="outline"
                                                      className={cn(
                                                        'text-[11px] whitespace-nowrap',
                                                        POA_STATUS_BADGE_CLASSES[spStatus] || ''
                                                      )}
                                                    >
                                                      {spStatus}
                                                    </Badge>
                                                  </TableCell>
                                                  <TableCell className="text-right tabular-nums font-medium">
                                                    <div className="flex items-center justify-end gap-2">
                                                      <span>{spProgress.toFixed(2)}%</span>
                                                      <Progress
                                                        value={spProgress}
                                                        className="w-16 h-1.5"
                                                      />
                                                    </div>
                                                  </TableCell>
                                                </TableRow>
                                              );
                                            })}
                                          </TableBody>
                                        </Table>
                                      </div>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              )}
                          </Fragment>
                        );
                      })}
                      {sortedProjectProgress.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} className="py-12 text-center">
                            <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                              <Inbox className="h-8 w-8 opacity-40" />
                              <p className="font-medium text-foreground">No se encontraron proyectos</p>
                              <p className="text-xs">
                                Intente ajustar los filtros de área, estado, tipo o búsqueda.
                              </p>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="rounded-lg border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 hover:bg-muted/30">
                        <TableHead className="min-w-[200px]">Proyecto</TableHead>
                        <TableHead className="min-w-[200px]">Sub-Producto</TableHead>
                        <TableHead className="text-center">Meta Anual</TableHead>
                        <TableHead className="text-center">T1 (Ej/Pr)</TableHead>
                        <TableHead className="text-center">T2 (Ej/Pr)</TableHead>
                        <TableHead className="text-center">T3 (Ej/Pr)</TableHead>
                        <TableHead className="text-center">T4 (Ej/Pr)</TableHead>
                        <TableHead className="text-center">Acum.</TableHead>
                        <TableHead className="text-right">% Anual</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(groupByArea
                        ? [...sortedProjectProgress].sort((a, b) => compareNaturalEs(a.area, b.area))
                        : sortedProjectProgress
                      ).map((project, projIdx, projArr) => {
                        const prevProj = projIdx > 0 ? projArr[projIdx - 1] : null;
                        const isNewArea =
                          groupByArea && (!prevProj || prevProj.area !== project.area);
                        const subs =
                          project.subProducts && project.subProducts.length > 0
                            ? project.subProducts
                            : [{ id: 'default', name: 'N/A' } as SubProduct];

                        return (
                          <Fragment key={project.id}>
                            {isNewArea && (
                              <TableRow className="bg-muted/60 hover:bg-muted/60">
                                <TableCell colSpan={9} className="py-2 px-4 text-xs font-semibold">
                                  {project.area}
                                </TableCell>
                              </TableRow>
                            )}
                            {subs.map((sp, spIdx) => {
                              const key = `${project.id}-${sp.id}`;
                              const qRecord = monitoringData[key];
                              const totalExec = (['1', '2', '3', '4'] as const).reduce(
                                (sum, q) => sum + Number(qRecord?.[q]?.executed || 0),
                                0
                              );
                              const progressInfo = project.subProductProgress.find(
                                (p) => p.id === sp.id
                              );
                              const pct = progressInfo ? progressInfo.progress : 0;
                              const completedInQuarter = getAnnualGoalCompletionQuarter(
                                qRecord,
                                sp.annualGoal
                              );
                              const matrixPad = compactMode ? 'py-1.5 px-3' : undefined;

                              return (
                                <TableRow
                                  key={`${project.id}-${sp.id}`}
                                  onClick={() =>
                                    setSheetTarget({ projectId: project.id, subProductId: sp.id })
                                  }
                                  className={cn(
                                    'hover:bg-primary/5 cursor-pointer',
                                    spIdx === 0 && 'border-t-2 border-t-border/70'
                                  )}
                                >
                                  {spIdx === 0 && (
                                    <TableCell
                                      rowSpan={subs.length}
                                      className={cn(matrixPad, 'align-top font-medium')}
                                    >
                                      <div className="line-clamp-2">{project.name}</div>
                                      {!groupByArea && (
                                        <div className="text-[11px] font-normal text-muted-foreground mt-0.5">
                                          {project.area}
                                        </div>
                                      )}
                                    </TableCell>
                                  )}
                                  <TableCell className={cn(matrixPad, 'text-primary/90 font-medium')}>
                                    {sp.name || 'N/A'}
                                  </TableCell>
                                  <TableCell className={cn(matrixPad, 'text-center tabular-nums')}>
                                    {sp.annualGoal ?? 'N/A'}
                                  </TableCell>
                                  {(['1', '2', '3', '4'] as const).map((q) => {
                                    const qData = qRecord?.[q];
                                    const p = Number(qData?.programmed || 0);
                                    const e = Number(qData?.executed || 0);
                                    const isClosedByGoal =
                                      completedInQuarter !== null &&
                                      Number(q) > completedInQuarter &&
                                      p === 0 &&
                                      e === 0;
                                    const cellTone =
                                      isClosedByGoal || qData?.status === 'Meta Cumplida'
                                        ? 'bg-teal-500/10 text-teal-700 dark:text-teal-300 font-medium'
                                        : p > 0 && e >= p
                                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold'
                                          : e > 0
                                            ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
                                            : p > 0
                                              ? 'bg-slate-500/10 text-foreground'
                                              : 'text-muted-foreground';
                                    return (
                                      <TableCell
                                        key={q}
                                        title={
                                          isClosedByGoal
                                            ? `Meta anual completada en T${completedInQuarter}`
                                            : undefined
                                        }
                                        className={cn(
                                          matrixPad,
                                          'text-center tabular-nums text-xs',
                                          cellTone
                                        )}
                                      >
                                        {isClosedByGoal ? 'Cerrado' : `${e}/${p}`}
                                      </TableCell>
                                    );
                                  })}
                                  <TableCell
                                    className={cn(matrixPad, 'text-center tabular-nums font-semibold')}
                                  >
                                    {totalExec}
                                  </TableCell>
                                  <TableCell
                                    className={cn(matrixPad, 'text-right tabular-nums font-semibold')}
                                  >
                                    {pct.toFixed(1)}%
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </Fragment>
                        );
                      })}
                      {sortedProjectProgress.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={9} className="py-12 text-center">
                            <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                              <Inbox className="h-8 w-8 opacity-40" />
                              <p className="font-medium text-foreground">No se encontraron proyectos</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
            {([1, 2, 3, 4] as const).map((quarter) => (
              <TabsContent key={quarter} value={String(quarter)} className="mt-4">
                <PoaQuarterTable
                  quarter={quarter}
                  filteredProjects={filteredProjects}
                  monitoringData={monitoringData}
                  statusFilter={statusFilter}
                  onlyWithQuarterActivity={onlyWithQuarterActivity}
                  onOnlyWithQuarterActivityChange={setOnlyWithQuarterActivity}
                  onlyPendingInQuarter={onlyPendingInQuarter}
                  onOnlyPendingInQuarterChange={setOnlyPendingInQuarter}
                  onlyMissingObservation={onlyMissingObservation}
                  onOnlyMissingObservationChange={setOnlyMissingObservation}
                  compactMode={compactMode}
                  groupByArea={groupByArea}
                  canUndo={canUndo}
                  onUndo={handleUndo}
                  onDataChange={handleMonitoringDataChange}
                  onQuickCompleteRows={(targets) => handleQuickCompleteRows(quarter, targets)}
                  onMarkClosedCompletedRows={(targets) =>
                    handleMarkClosedCompletedRows(quarter, targets)
                  }
                  onCopyFromPreviousQuarter={(targets) =>
                    handleCopyFromPreviousQuarter(quarter, targets)
                  }
                  onBulkImport={(updates) => handleBulkImportQuarter(quarter, updates)}
                  onOpenSubProductSheet={(projectId, subProductId) =>
                    setSheetTarget({ projectId, subProductId })
                  }
                />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <PoaSubProductSheet
        open={Boolean(sheetTarget)}
        onOpenChange={(open) => {
          if (!open) setSheetTarget(null);
        }}
        project={
          sheetTarget
            ? projectsForYear.find((p) => p.id === sheetTarget.projectId) || null
            : null
        }
        subProduct={
          sheetTarget
            ? (() => {
                const proj = projectsForYear.find((p) => p.id === sheetTarget.projectId);
                if (!proj) return null;
                if (sheetTarget.subProductId === 'default') {
                  return { id: 'default', projectId: proj.id, name: 'N/A' };
                }
                return (
                  proj.subProducts?.find((sp) => sp.id === sheetTarget.subProductId) || null
                );
              })()
            : null
        }
        quartersData={
          sheetTarget
            ? monitoringData[`${sheetTarget.projectId}-${sheetTarget.subProductId}`]
            : undefined
        }
        onDataChange={handleMonitoringDataChange}
      />
    </div>
  );
}
