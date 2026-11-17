'use client';

import { Fragment, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CalendarRange,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  Inbox,
  MessageSquarePlus,
  MessageSquareText,
  Undo2,
} from 'lucide-react';
import type { Project, QuarterlyData, SubProduct } from '@/lib/types';
import {
  compareNaturalEs,
  isQuarterClosedByAnnualGoal,
  POA_STATUS_OPTIONS,
  type MonitoringDataState,
} from '@/lib/poa-calculations';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  PoaQuarterImportDialog,
  type ParsedPoaQuarterUpdate,
} from '@/components/poa/poa-quarter-import-dialog';
import { cn } from '@/lib/utils';

const STATUS_DOT_CLASSES: Record<string, string> = {
  Completado: 'bg-emerald-500',
  'Meta Cumplida': 'bg-teal-500',
  'En Ejecución': 'bg-blue-500',
  Retrasado: 'bg-amber-500',
  Planificado: 'bg-slate-400',
  'Sin Ejecución': 'bg-red-500',
  Cancelado: 'bg-zinc-400',
  Pospuesto: 'bg-sky-500',
  'No Reportado': 'bg-zinc-400',
};

interface PoaQuarterTableProps {
  quarter: 1 | 2 | 3 | 4;
  filteredProjects: Project[];
  monitoringData: MonitoringDataState;
  statusFilter: string;
  onlyWithQuarterActivity: boolean;
  onOnlyWithQuarterActivityChange: (val: boolean) => void;
  onlyPendingInQuarter: boolean;
  onOnlyPendingInQuarterChange: (val: boolean) => void;
  onlyMissingObservation: boolean;
  onOnlyMissingObservationChange: (val: boolean) => void;
  compactMode: boolean;
  groupByArea: boolean;
  canUndo: boolean;
  onUndo: () => void;
  onDataChange: (
    projectId: string,
    subProductId: string,
    quarter: number,
    field: keyof QuarterlyData,
    value: string | number
  ) => void;
  onQuickCompleteRows?: (
    targets: Array<{ projectId: string; subProductId: string; programmed: number }>
  ) => void;
  onMarkClosedCompletedRows?: (
    targets: Array<{ projectId: string; subProductId: string }>
  ) => void;
  onCopyFromPreviousQuarter?: (
    targets: Array<{ projectId: string; subProductId: string; programmed: number }>
  ) => void;
  onBulkImport?: (updates: ParsedPoaQuarterUpdate[]) => void;
  onOpenSubProductSheet?: (projectId: string, subProductId: string) => void;
}

interface VisibleSubRow {
  project: Project;
  projectIndex: number;
  sp: SubProduct;
  isFirstInProject: boolean;
  projectRowSpan: number;
  flatIndex: number;
  allQuarters: Record<'1' | '2' | '3' | '4', QuarterlyData> | undefined;
  data: QuarterlyData;
  closedByPriorQuarter: 1 | 2 | 3 | 4 | null;
}

export function PoaQuarterTable({
  quarter,
  filteredProjects,
  monitoringData,
  statusFilter,
  onlyWithQuarterActivity,
  onOnlyWithQuarterActivityChange,
  onlyPendingInQuarter,
  onOnlyPendingInQuarterChange,
  onlyMissingObservation,
  onOnlyMissingObservationChange,
  compactMode,
  groupByArea,
  canUndo,
  onUndo,
  onDataChange,
  onQuickCompleteRows,
  onMarkClosedCompletedRows,
  onCopyFromPreviousQuarter,
  onBulkImport,
  onOpenSubProductSheet,
}: PoaQuarterTableProps) {
  const qKey = quarter.toString() as '1' | '2' | '3' | '4';
  const prevQKey = quarter > 1 ? ((quarter - 1).toString() as '1' | '2' | '3') : null;
  const containerRef = useRef<HTMLDivElement>(null);
  const [openObsKey, setOpenObsKey] = useState<string | null>(null);
  const [collapsedAreas, setCollapsedAreas] = useState<Record<string, boolean>>({});

  const visibleRows = useMemo<VisibleSubRow[]>(() => {
    const orderedProjects = groupByArea
      ? [...filteredProjects].sort((a, b) => compareNaturalEs(a.area, b.area))
      : filteredProjects;

    const rows: VisibleSubRow[] = [];
    let flatIdx = 0;
    let visibleProjIdx = 0;

    orderedProjects.forEach((project) => {
      const subProducts =
        project.subProducts && project.subProducts.length > 0
          ? project.subProducts
          : [{ id: 'default', name: 'N/A' } as SubProduct];

      const matchingSubs: Array<{
        sp: SubProduct;
        allQuarters: Record<'1' | '2' | '3' | '4', QuarterlyData> | undefined;
        data: QuarterlyData;
        closedByPriorQuarter: 1 | 2 | 3 | 4 | null;
      }> = [];

      subProducts.forEach((sp) => {
        const key = `${project.id}-${sp.id}`;
        const allQuarters = monitoringData[key];
        const data: QuarterlyData = allQuarters?.[qKey] || {
          programmed: 0,
          executed: 0,
          status: 'Sin Ejecución',
          observation: '',
          evidenceUrl: '',
        };

        const programmed = Number(data.programmed) || 0;
        const executed = Number(data.executed) || 0;
        const closedByPriorQuarter = isQuarterClosedByAnnualGoal(
          allQuarters,
          sp.annualGoal,
          quarter
        );

        if (onlyWithQuarterActivity && programmed === 0 && executed === 0) {
          return;
        }
        if (onlyPendingInQuarter) {
          const isAlreadyClosedOrCompleted =
            closedByPriorQuarter !== null ||
            data.status === 'Meta Cumplida' ||
            data.status === 'Completado';
          const isPending =
            !isAlreadyClosedOrCompleted &&
            ((programmed > 0 && executed < programmed) ||
              data.status === 'Sin Ejecución' ||
              data.status === 'Planificado' ||
              data.status === 'Retrasado');
          if (!isPending) return;
        }
        if (onlyMissingObservation) {
          const isDeviation =
            data.status === 'Retrasado' ||
            data.status === 'Cancelado' ||
            data.status === 'Pospuesto';
          const hasObs = Boolean(data.observation && data.observation.trim().length > 0);
          if (!isDeviation || hasObs) return;
        }
        if (statusFilter !== 'all' && data.status !== statusFilter) {
          return;
        }

        matchingSubs.push({ sp, allQuarters, data, closedByPriorQuarter });
      });

      if (matchingSubs.length === 0) return;

      const currentProjIdx = visibleProjIdx++;
      matchingSubs.forEach((entry, idx) => {
        rows.push({
          project,
          projectIndex: currentProjIdx,
          sp: entry.sp,
          isFirstInProject: idx === 0,
          projectRowSpan: matchingSubs.length,
          flatIndex: flatIdx++,
          allQuarters: entry.allQuarters,
          data: entry.data,
          closedByPriorQuarter: entry.closedByPriorQuarter,
        });
      });
    });

    return rows;
  }, [
    filteredProjects,
    monitoringData,
    quarter,
    qKey,
    onlyWithQuarterActivity,
    onlyPendingInQuarter,
    onlyMissingObservation,
    statusFilter,
    groupByArea,
  ]);

  const batchCompletableTargets = useMemo(() => {
    return visibleRows
      .filter((r) => (Number(r.data.programmed) || 0) > 0 && (Number(r.data.executed) || 0) === 0)
      .map((r) => ({
        projectId: r.project.id,
        subProductId: r.sp.id,
        programmed: Number(r.data.programmed) || 0,
      }));
  }, [visibleRows]);

  const copyablePrevTargets = useMemo(() => {
    if (!prevQKey) return [];
    return visibleRows
      .filter((r) => {
        if (r.closedByPriorQuarter !== null || r.data.status === 'Meta Cumplida') {
          return false;
        }
        const currProg = Number(r.data.programmed) || 0;
        const prevProg = Number(r.allQuarters?.[prevQKey]?.programmed) || 0;
        return currProg === 0 && prevProg > 0;
      })
      .map((r) => ({
        projectId: r.project.id,
        subProductId: r.sp.id,
        programmed: Number(r.allQuarters?.[prevQKey]?.programmed) || 0,
      }));
  }, [visibleRows, prevQKey]);

  const closedPendingTargets = useMemo(() => {
    return visibleRows
      .filter((r) => r.closedByPriorQuarter !== null && r.data.status === 'Sin Ejecución')
      .map((r) => ({
        projectId: r.project.id,
        subProductId: r.sp.id,
      }));
  }, [visibleRows]);

  const handleNumericChange = (
    projectId: string,
    subProductId: string,
    field: 'programmed' | 'executed',
    rawValue: string
  ) => {
    const parsed = rawValue === '' ? 0 : Number(rawValue);
    if (Number.isNaN(parsed) || parsed < 0) return;
    onDataChange(projectId, subProductId, quarter, field, parsed);
  };

  const handleCellKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    rowIdx: number,
    col: 'programmed' | 'executed',
    rowKey: string
  ) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      setOpenObsKey(rowKey);
      return;
    }
    if (e.key !== 'Enter' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const nextRow = e.key === 'ArrowUp' ? rowIdx - 1 : rowIdx + 1;
    if (nextRow < 0 || nextRow >= visibleRows.length) return;
    const targetInput = containerRef.current?.querySelector<HTMLInputElement>(
      `input[data-poa-col="${col}"][data-poa-row="${nextRow}"]`
    );
    if (targetInput) {
      targetInput.focus();
      targetInput.select();
    }
  };

  const toggleAreaGroup = (areaName: string) => {
    setCollapsedAreas((prev) => ({ ...prev, [areaName]: !prev[areaName] }));
  };

  const cellPad = compactMode ? 'py-1.5 px-3' : 'p-4';

  return (
    <TooltipProvider delayDuration={200}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/20 px-3 py-2">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Checkbox
                id={`only-active-q${quarter}`}
                checked={onlyWithQuarterActivity}
                onCheckedChange={(checked) => onOnlyWithQuarterActivityChange(Boolean(checked))}
              />
              <Label
                htmlFor={`only-active-q${quarter}`}
                className="text-xs font-medium cursor-pointer"
              >
                Solo con metas en T{quarter}
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id={`only-pending-q${quarter}`}
                checked={onlyPendingInQuarter}
                onCheckedChange={(checked) => onOnlyPendingInQuarterChange(Boolean(checked))}
              />
              <Label
                htmlFor={`only-pending-q${quarter}`}
                className="text-xs font-medium cursor-pointer"
              >
                Solo pendientes
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id={`only-missing-obs-q${quarter}`}
                checked={onlyMissingObservation}
                onCheckedChange={(checked) => onOnlyMissingObservationChange(Boolean(checked))}
              />
              <Label
                htmlFor={`only-missing-obs-q${quarter}`}
                className="text-xs font-medium cursor-pointer"
              >
                Sin obs. con desvío
              </Label>
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              {visibleRows.length} {visibleRows.length === 1 ? 'sub-producto' : 'sub-productos'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {canUndo && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={onUndo}
                title="Deshacer la última edición en el monitoreo"
              >
                <Undo2 className="mr-1.5 h-3.5 w-3.5" />
                Deshacer
              </Button>
            )}
            {onCopyFromPreviousQuarter && prevQKey && copyablePrevTargets.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => onCopyFromPreviousQuarter(copyablePrevTargets)}
                title={`Copiar metas programadas del Trimestre ${prevQKey} en filas con Programado = 0`}
              >
                <Copy className="mr-1.5 h-3.5 w-3.5" />
                Copiar Prog. T{prevQKey} ({copyablePrevTargets.length})
              </Button>
            )}
            {onBulkImport && (
              <PoaQuarterImportDialog
                quarter={quarter}
                projects={filteredProjects}
                onApplyImport={onBulkImport}
              />
            )}
            {onMarkClosedCompletedRows && closedPendingTargets.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs border-teal-200 text-teal-700 hover:bg-teal-50 dark:border-teal-800 dark:text-teal-300"
                onClick={() => onMarkClosedCompletedRows(closedPendingTargets)}
                title="Cambiar a 'Meta Cumplida' las filas 0/0 cuya meta anual ya fue completada en trimestres anteriores"
              >
                <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-teal-600" />
                Marcar cerrados ({closedPendingTargets.length})
              </Button>
            )}
            {onQuickCompleteRows && batchCompletableTargets.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => onQuickCompleteRows(batchCompletableTargets)}
              >
                <CheckCheck className="mr-1.5 h-3.5 w-3.5 text-emerald-600" />
                Igualar Ejec. = Prog. ({batchCompletableTargets.length})
              </Button>
            )}
          </div>
        </div>

        <div ref={containerRef} className="rounded-lg border max-h-[68vh] overflow-auto">
          <table className="w-full caption-bottom text-sm">
            <TableHeader className="sticky top-0 z-10 bg-muted/95 backdrop-blur-sm shadow-sm">
              <TableRow className="hover:bg-transparent">
                <TableHead className="min-w-[210px] w-[20%]">Proyecto / Área</TableHead>
                <TableHead className="min-w-[200px] w-[20%]">Sub-Producto</TableHead>
                <TableHead className="min-w-[100px]">Unidad</TableHead>
                <TableHead className="text-center">Meta Anual</TableHead>
                <TableHead className="text-center">Acum. Anual</TableHead>
                <TableHead className="text-center">Programado</TableHead>
                <TableHead className="text-center">Ejecutado</TableHead>
                <TableHead className="text-center min-w-[115px]">% Ejecución</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-center">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleRows.map((row, idx) => {
                const {
                  project,
                  projectIndex,
                  sp,
                  isFirstInProject,
                  projectRowSpan,
                  flatIndex,
                  allQuarters,
                  data,
                  closedByPriorQuarter,
                } = row;

                const prevRow = idx > 0 ? visibleRows[idx - 1] : null;
                const isNewArea = groupByArea && (!prevRow || prevRow.project.area !== project.area);
                const isAreaCollapsed = groupByArea && Boolean(collapsedAreas[project.area]);

                const programmed = Number(data.programmed) || 0;
                const executed = Number(data.executed) || 0;

                const totalAnnualExecuted = (['1', '2', '3', '4'] as const).reduce(
                  (sum, q) => sum + Number(allQuarters?.[q]?.executed || 0),
                  0
                );
                const annualGoalNum = Number(sp.annualGoal) || 0;
                const goalReached = annualGoalNum > 0 && totalAnnualExecuted >= annualGoalNum;
                const exceedsAnnualGoal = annualGoalNum > 0 && totalAnnualExecuted > annualGoalNum;
                const exceedsQuarterProgrammed = programmed > 0 && executed > programmed;
                const isUnprogrammedExecution = programmed === 0 && executed > 0;

                let executionPctNum = 0;
                let executionLabel = 'N/A';
                if (programmed > 0) {
                  executionPctNum = Math.min((executed / programmed) * 100, 100);
                  executionLabel = `${executionPctNum.toFixed(1)}%`;
                } else if (executed > 0) {
                  executionPctNum = 100;
                  executionLabel = '100%';
                }

                const hasObservation = Boolean(
                  data.observation && data.observation.trim().length > 0
                );
                const hasEvidence = Boolean(
                  data.evidenceUrl && data.evidenceUrl.trim().length > 0
                );
                const hasValidEvidenceUrl = Boolean(
                  data.evidenceUrl && /^https?:\/\//i.test(data.evidenceUrl.trim())
                );
                const needsObservationWarning =
                  !hasObservation &&
                  (data.status === 'Retrasado' ||
                    data.status === 'Cancelado' ||
                    data.status === 'Pospuesto');

                const statusDotClass = STATUS_DOT_CLASSES[data.status] || 'bg-zinc-400';
                const rowKey = `${project.id}-${sp.id}-q${quarter}`;

                return (
                  <Fragment key={`${project.id}-${sp.id}`}>
                    {isNewArea && (
                      <TableRow className="bg-muted/60 hover:bg-muted/80">
                        <TableCell colSpan={10} className="py-2 px-3">
                          <button
                            type="button"
                            onClick={() => toggleAreaGroup(project.area)}
                            className="flex items-center gap-2 text-xs font-semibold text-foreground w-full text-left"
                          >
                            {isAreaCollapsed ? (
                              <ChevronRight className="h-4 w-4 shrink-0" />
                            ) : (
                              <ChevronDown className="h-4 w-4 shrink-0" />
                            )}
                            <span>{project.area}</span>
                          </button>
                        </TableCell>
                      </TableRow>
                    )}

                    {!isAreaCollapsed && (
                      <TableRow
                        className={cn(
                          projectIndex % 2 === 1
                            ? 'bg-muted/20 hover:bg-muted/40'
                            : 'hover:bg-muted/40',
                          isFirstInProject && projectIndex > 0 && 'border-t-2 border-t-border'
                        )}
                      >
                        {isFirstInProject && (
                          <TableCell
                            rowSpan={projectRowSpan}
                            className={cn(cellPad, 'align-top font-medium')}
                          >
                            <div className="line-clamp-3" title={project.name}>
                              {project.name}
                            </div>
                            {!groupByArea && (
                              <div className="text-[11px] font-normal text-muted-foreground mt-1">
                                {project.area}
                              </div>
                            )}
                          </TableCell>
                        )}
                        <TableCell className={cn(cellPad, 'align-middle')}>
                          <div>{sp.name || 'N/A'}</div>
                          {closedByPriorQuarter !== null && (
                            <Badge
                              variant="outline"
                              className="mt-1 text-[10px] font-medium bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800"
                            >
                              Meta anual cubierta en T{closedByPriorQuarter}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className={cn(cellPad, 'text-muted-foreground text-xs')}>
                          {sp.unitOfMeasure || 'N/A'}
                        </TableCell>
                        <TableCell className={cn(cellPad, 'text-center tabular-nums')}>
                          {sp.annualGoal || 'N/A'}
                        </TableCell>
                        <TableCell className={cn(cellPad, 'text-center tabular-nums text-xs')}>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 font-semibold cursor-help',
                                  exceedsAnnualGoal
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : goalReached
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : 'text-foreground'
                                )}
                              >
                                {totalAnnualExecuted}
                                {annualGoalNum > 0 ? ` / ${annualGoalNum}` : ''}
                                {exceedsAnnualGoal && <AlertTriangle className="h-3 w-3" />}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="text-xs space-y-1">
                              <div className="font-semibold">
                                Desglose por Trimestre (Ejec. / Prog.)
                              </div>
                              <div className="grid grid-cols-4 gap-2 tabular-nums">
                                {(['1', '2', '3', '4'] as const).map((q) => (
                                  <div
                                    key={q}
                                    className={cn(
                                      'rounded px-1.5 py-0.5 border text-center',
                                      q === qKey && 'border-primary bg-primary/10 font-semibold'
                                    )}
                                  >
                                    <div className="text-[10px] text-muted-foreground">T{q}</div>
                                    <div>
                                      {allQuarters?.[q]?.executed ?? 0}/
                                      {allQuarters?.[q]?.programmed ?? 0}
                                    </div>
                                  </div>
                                ))}
                              </div>
                              {exceedsAnnualGoal && (
                                <p className="text-amber-500 font-medium pt-0.5">
                                  El acumulado anual supera la meta anual ({annualGoalNum}).
                                </p>
                              )}
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                        <TableCell className={cellPad}>
                          <Input
                            type="number"
                            min={0}
                            data-poa-col="programmed"
                            data-poa-row={flatIndex}
                            value={data.programmed ?? 0}
                            onFocus={(e) => e.currentTarget.select()}
                            onKeyDown={(e) =>
                              handleCellKeyDown(e, flatIndex, 'programmed', rowKey)
                            }
                            onChange={(e) =>
                              handleNumericChange(project.id, sp.id, 'programmed', e.target.value)
                            }
                            className="w-20 h-8 text-center mx-auto tabular-nums bg-background"
                          />
                        </TableCell>
                        <TableCell className={cellPad}>
                          <div className="flex items-center justify-center gap-1">
                            <Input
                              type="number"
                              min={0}
                              data-poa-col="executed"
                              data-poa-row={flatIndex}
                              value={data.executed ?? 0}
                              onFocus={(e) => e.currentTarget.select()}
                              onKeyDown={(e) =>
                                handleCellKeyDown(e, flatIndex, 'executed', rowKey)
                              }
                              onChange={(e) =>
                                handleNumericChange(project.id, sp.id, 'executed', e.target.value)
                              }
                              className={cn(
                                'w-20 h-8 text-center tabular-nums bg-background',
                                (exceedsQuarterProgrammed || isUnprogrammedExecution) &&
                                  'border-amber-500 focus-visible:ring-amber-500'
                              )}
                            />
                            {(exceedsQuarterProgrammed || isUnprogrammedExecution) && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                                </TooltipTrigger>
                                <TooltipContent side="top" className="text-xs max-w-[200px]">
                                  {isUnprogrammedExecution
                                    ? 'Ejecución no programada (Programado = 0 en este trimestre).'
                                    : 'La ejecución supera la meta programada del trimestre.'}
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className={cn(cellPad, 'text-center')}>
                          <div className="flex flex-col items-center gap-1">
                            <span
                              className={cn(
                                'text-xs font-semibold tabular-nums',
                                isUnprogrammedExecution
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : executionPctNum >= 100 && executionLabel !== 'N/A'
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : executionPctNum > 0
                                      ? 'text-blue-600 dark:text-blue-400'
                                      : 'text-muted-foreground'
                              )}
                            >
                              {executionLabel}
                              {isUnprogrammedExecution ? ' (No prog.)' : ''}
                            </span>
                            {executionLabel !== 'N/A' && (
                              <Progress value={executionPctNum} className="w-16 h-1.5" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className={cellPad}>
                          <div className="space-y-1">
                            <Select
                              value={data.status || 'Sin Ejecución'}
                              onValueChange={(value) =>
                                onDataChange(project.id, sp.id, quarter, 'status', value)
                              }
                            >
                              <SelectTrigger className="w-[148px] h-8 bg-background text-xs">
                                <div className="flex items-center gap-2 truncate">
                                  <span
                                    className={cn('h-2 w-2 rounded-full shrink-0', statusDotClass)}
                                  />
                                  <SelectValue />
                                </div>
                              </SelectTrigger>
                              <SelectContent>
                                {POA_STATUS_OPTIONS.map((statusOption) => (
                                  <SelectItem key={statusOption} value={statusOption}>
                                    <div className="flex items-center gap-2">
                                      <span
                                        className={cn(
                                          'h-2 w-2 rounded-full shrink-0',
                                          STATUS_DOT_CLASSES[statusOption] || 'bg-zinc-400'
                                        )}
                                      />
                                      <span>{statusOption}</span>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {closedByPriorQuarter !== null && data.status === 'Sin Ejecución' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onDataChange(
                                    project.id,
                                    sp.id,
                                    quarter,
                                    'status',
                                    'Meta Cumplida'
                                  )
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:underline dark:text-teal-300"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                Cambiar a Meta Cumplida
                              </button>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className={cn(cellPad, 'text-center whitespace-nowrap')}>
                          <div className="inline-flex items-center gap-0.5">
                            {onQuickCompleteRows && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    type="button"
                                    disabled={programmed <= 0 || executed === programmed}
                                    onClick={() =>
                                      onQuickCompleteRows([
                                        { projectId: project.id, subProductId: sp.id, programmed },
                                      ])
                                    }
                                    className="h-8 w-8 text-emerald-600 hover:text-emerald-700 disabled:opacity-30"
                                    aria-label="Igualar ejecutado a programado"
                                  >
                                    <CheckCheck className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="text-xs">
                                  Igualar Ejecutado = Programado ({programmed})
                                </TooltipContent>
                              </Tooltip>
                            )}
                            <Popover
                              open={openObsKey === rowKey}
                              onOpenChange={(open) => setOpenObsKey(open ? rowKey : null)}
                            >
                              <PopoverTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  type="button"
                                  className={cn(
                                    'relative h-8 w-8',
                                    hasObservation || hasEvidence
                                      ? 'text-primary'
                                      : needsObservationWarning
                                        ? 'text-amber-600'
                                        : 'text-muted-foreground'
                                  )}
                                  title={
                                    hasObservation
                                      ? data.observation
                                      : needsObservationWarning
                                        ? 'Se recomienda añadir una observación explicativa'
                                        : 'Añadir observación o evidencia (Ctrl+Enter)'
                                  }
                                  aria-label={`Observación T${quarter}`}
                                >
                                  {hasObservation || hasEvidence ? (
                                    <MessageSquareText className="h-4 w-4" />
                                  ) : (
                                    <MessageSquarePlus className="h-4 w-4" />
                                  )}
                                  {needsObservationWarning && (
                                    <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-amber-500" />
                                  )}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-80 space-y-3" align="end">
                                <div className="space-y-1">
                                  <p className="text-xs font-semibold">
                                    Observación y Evidencia — Trimestre {quarter}
                                  </p>
                                  <p className="text-[11px] text-muted-foreground line-clamp-1">
                                    {sp.name || project.name}
                                  </p>
                                  {needsObservationWarning && (
                                    <p className="text-[11px] text-amber-600 font-medium">
                                      Recomendado: documente el motivo del estado &quot;{data.status}&quot;.
                                    </p>
                                  )}
                                </div>
                                <Textarea
                                  rows={3}
                                  placeholder="Escriba notas de seguimiento, desvíos o logros..."
                                  value={data.observation || ''}
                                  onChange={(e) =>
                                    onDataChange(
                                      project.id,
                                      sp.id,
                                      quarter,
                                      'observation',
                                      e.target.value
                                    )
                                  }
                                  className="text-xs"
                                />
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between">
                                    <Label className="text-[11px] text-muted-foreground">
                                      Enlace / Referencia de Evidencia
                                    </Label>
                                    {hasValidEvidenceUrl && (
                                      <a
                                        href={data.evidenceUrl!.trim()}
                                        target="_blank"
                                        rel="noreferrer noopener"
                                        className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                                      >
                                        Abrir <ExternalLink className="h-3 w-3" />
                                      </a>
                                    )}
                                  </div>
                                  <Input
                                    type="text"
                                    placeholder="https://... o código de acta"
                                    value={data.evidenceUrl || ''}
                                    onChange={(e) =>
                                      onDataChange(
                                        project.id,
                                        sp.id,
                                        quarter,
                                        'evidenceUrl',
                                        e.target.value
                                      )
                                    }
                                    className="h-8 text-xs"
                                  />
                                </div>
                              </PopoverContent>
                            </Popover>
                            {onOpenSubProductSheet && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    type="button"
                                    onClick={() => onOpenSubProductSheet(project.id, sp.id)}
                                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                                    aria-label="Editar todos los trimestres T1-T4"
                                  >
                                    <CalendarRange className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="text-xs">
                                  Editar T1–T4 en panel lateral
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })}
              {visibleRows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="h-40 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                      <div className="rounded-full bg-muted p-3">
                        <Inbox className="h-6 w-6 text-muted-foreground/70" />
                      </div>
                      <p className="text-sm font-medium text-foreground/80">
                        No hay metas que coincidan en este trimestre
                      </p>
                      <p className="text-xs max-w-xs">
                        Ajuste los filtros de área, estado o desactive los interruptores rápidos.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </table>
        </div>
      </div>
    </TooltipProvider>
  );
}
