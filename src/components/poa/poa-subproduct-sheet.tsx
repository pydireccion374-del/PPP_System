'use client';

import { CheckCircle2, ExternalLink } from 'lucide-react';
import type { PoaMonitoringData, Project, QuarterlyData, SubProduct } from '@/lib/types';
import {
  getAnnualGoalCompletionQuarter,
  POA_STATUS_BADGE_CLASSES,
  POA_STATUS_OPTIONS,
} from '@/lib/poa-calculations';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface PoaSubProductSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project | null;
  subProduct: SubProduct | null;
  quartersData?: PoaMonitoringData['quarters'];
  onDataChange: (
    projectId: string,
    subProductId: string,
    quarter: number,
    field: keyof QuarterlyData,
    value: string | number
  ) => void;
}

export function PoaSubProductSheet({
  open,
  onOpenChange,
  project,
  subProduct,
  quartersData,
  onDataChange,
}: PoaSubProductSheetProps) {
  if (!project || !subProduct) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-xl" />
      </Sheet>
    );
  }

  const totalExecuted = (['1', '2', '3', '4'] as const).reduce(
    (sum, q) => sum + Number(quartersData?.[q]?.executed || 0),
    0
  );
  const totalProgrammed = (['1', '2', '3', '4'] as const).reduce(
    (sum, q) => sum + Number(quartersData?.[q]?.programmed || 0),
    0
  );
  const annualGoal = Number(subProduct.annualGoal) || 0;
  const completedInQuarter = getAnnualGoalCompletionQuarter(quartersData, annualGoal);
  const annualProgress =
    annualGoal > 0
      ? Math.min((totalExecuted / annualGoal) * 100, 100)
      : totalExecuted > 0
        ? 100
        : 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader className="pb-4 border-b">
          <div className="text-xs font-medium text-muted-foreground">{project.area}</div>
          <SheetTitle className="text-base leading-snug">{subProduct.name}</SheetTitle>
          <SheetDescription className="text-xs">
            Proyecto: <span className="font-medium text-foreground">{project.name}</span> · Unidad:{' '}
            <span className="font-medium text-foreground">
              {subProduct.unitOfMeasure || 'N/A'}
            </span>
          </SheetDescription>

          <div className="pt-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span>
                Acumulado anual:{' '}
                <strong className="tabular-nums">
                  {totalExecuted}
                  {annualGoal > 0 ? ` / ${annualGoal}` : ''}
                </strong>{' '}
                (Prog. acumulado: <span className="tabular-nums">{totalProgrammed}</span>)
              </span>
              <span className="font-bold tabular-nums text-primary">
                {annualProgress.toFixed(1)}%
              </span>
            </div>
            <Progress value={annualProgress} className="h-2" />
          </div>
        </SheetHeader>

        <div className="space-y-4 py-5">
          {([1, 2, 3, 4] as const).map((quarter) => {
            const qKey = String(quarter) as '1' | '2' | '3' | '4';
            const qData: QuarterlyData = quartersData?.[qKey] || {
              programmed: 0,
              executed: 0,
              status: 'Sin Ejecución',
              observation: '',
              evidenceUrl: '',
            };
            const qProg = Number(qData.programmed) || 0;
            const qExec = Number(qData.executed) || 0;
            const qPct =
              qProg > 0
                ? Math.min((qExec / qProg) * 100, 100)
                : qExec > 0
                  ? 100
                  : 0;
            const hasValidUrl = Boolean(
              qData.evidenceUrl && /^https?:\/\//i.test(qData.evidenceUrl.trim())
            );
            const isClosedByPriorGoal =
              completedInQuarter !== null &&
              quarter > completedInQuarter &&
              qProg === 0 &&
              qExec === 0;

            return (
              <div
                key={quarter}
                className="rounded-lg border bg-card p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">Trimestre {quarter}</span>
                    <Badge
                      variant="outline"
                      className={cn('text-[11px]', POA_STATUS_BADGE_CLASSES[qData.status] || '')}
                    >
                      {qData.status}
                    </Badge>
                    {isClosedByPriorGoal && (
                      <Badge
                        variant="outline"
                        className="text-[10px] bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800"
                      >
                        Cubierta en T{completedInQuarter}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {isClosedByPriorGoal && qData.status === 'Sin Ejecución' && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-6 px-2 text-[11px] border-teal-200 text-teal-700 hover:bg-teal-50 dark:border-teal-800 dark:text-teal-300"
                        onClick={() =>
                          onDataChange(project.id, subProduct.id, quarter, 'status', 'Meta Cumplida')
                        }
                      >
                        <CheckCircle2 className="mr-1 h-3 w-3" />
                        Marcar Meta Cumplida
                      </Button>
                    )}
                    <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                      {qProg > 0 || qExec > 0 ? `${qPct.toFixed(1)}%` : 'Sin actividad'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor={`sheet-prog-${quarter}`} className="text-xs">
                      Programado
                    </Label>
                    <Input
                      id={`sheet-prog-${quarter}`}
                      type="number"
                      min={0}
                      value={qProg}
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => {
                        const val = e.target.value === '' ? 0 : Number(e.target.value);
                        if (!Number.isNaN(val) && val >= 0) {
                          onDataChange(project.id, subProduct.id, quarter, 'programmed', val);
                        }
                      }}
                      className="h-8 tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor={`sheet-exec-${quarter}`} className="text-xs">
                      Ejecutado
                    </Label>
                    <Input
                      id={`sheet-exec-${quarter}`}
                      type="number"
                      min={0}
                      value={qExec}
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => {
                        const val = e.target.value === '' ? 0 : Number(e.target.value);
                        if (!Number.isNaN(val) && val >= 0) {
                          onDataChange(project.id, subProduct.id, quarter, 'executed', val);
                        }
                      }}
                      className="h-8 tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Estado</Label>
                    <Select
                      value={qData.status || 'Sin Ejecución'}
                      onValueChange={(val) =>
                        onDataChange(project.id, subProduct.id, quarter, 'status', val)
                      }
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {POA_STATUS_OPTIONS.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-2">
                  <div className="space-y-1">
                    <Label htmlFor={`sheet-obs-${quarter}`} className="text-xs">
                      Observación
                    </Label>
                    <Textarea
                      id={`sheet-obs-${quarter}`}
                      rows={2}
                      placeholder="Notas de seguimiento, logros o justificación de desvíos..."
                      value={qData.observation || ''}
                      onChange={(e) =>
                        onDataChange(
                          project.id,
                          subProduct.id,
                          quarter,
                          'observation',
                          e.target.value
                        )
                      }
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <Label htmlFor={`sheet-evid-${quarter}`} className="text-xs">
                        Enlace / Referencia de Evidencia (opcional)
                      </Label>
                      {hasValidUrl && (
                        <a
                          href={qData.evidenceUrl!.trim()}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                        >
                          Abrir <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <Input
                      id={`sheet-evid-${quarter}`}
                      type="text"
                      placeholder="https://... o código de expediente/acta"
                      value={qData.evidenceUrl || ''}
                      onChange={(e) =>
                        onDataChange(
                          project.id,
                          subProduct.id,
                          quarter,
                          'evidenceUrl',
                          e.target.value
                        )
                      }
                      className="h-8 text-xs"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
