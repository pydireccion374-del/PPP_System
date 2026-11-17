'use client';

import {
  Briefcase,
  Percent,
  CheckCircle,
  Play,
  Calendar,
  AlertTriangle,
  PauseCircle,
  Target,
  ListChecks,
  Ban,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { PoaActiveTab } from '@/lib/poa-calculations';
import { cn } from '@/lib/utils';

export interface PoaSummaryStats {
  totalProjects: number;
  completedProjects: number;
  inProgressProjects: number;
  plannedProjects: number;
  delayedProjects: number;
  canceledProjects: number;
  postponedProjects: number;
  noProgressProjects: number;
  overallProgress: number;
}

export interface PoaSummaryGoals {
  programmed: number;
  unprogrammed: number;
}

interface PoaSummaryCardsProps {
  summaryStats: PoaSummaryStats;
  summaryGoals: PoaSummaryGoals;
  activeTab: PoaActiveTab;
  activeStatusFilter?: string;
  onStatusSelect?: (status: string) => void;
}

export function PoaSummaryCards({
  summaryStats,
  summaryGoals,
  activeTab,
  activeStatusFilter = 'all',
  onStatusSelect,
}: PoaSummaryCardsProps) {
  const statusItems = [
    {
      status: 'Completado',
      label: 'Completados',
      count: summaryStats.completedProjects,
      barColor: 'bg-emerald-500',
      textColor: 'text-emerald-600 dark:text-emerald-400',
      activeRing: 'border-emerald-500 bg-emerald-500/10',
      icon: CheckCircle,
    },
    {
      status: 'En Ejecución',
      label: 'En Ejecución',
      count: summaryStats.inProgressProjects,
      barColor: 'bg-blue-500',
      textColor: 'text-blue-600 dark:text-blue-400',
      activeRing: 'border-blue-500 bg-blue-500/10',
      icon: Play,
    },
    {
      status: 'Planificado',
      label: 'Planificados',
      count: summaryStats.plannedProjects,
      barColor: 'bg-slate-400',
      textColor: 'text-slate-600 dark:text-slate-300',
      activeRing: 'border-slate-500 bg-slate-500/10',
      icon: Calendar,
    },
    {
      status: 'Retrasado',
      label: 'Retrasados',
      count: summaryStats.delayedProjects,
      barColor: 'bg-amber-500',
      textColor: 'text-amber-600 dark:text-amber-400',
      activeRing: 'border-amber-500 bg-amber-500/10',
      icon: AlertTriangle,
    },
    {
      status: 'Pospuesto',
      label: 'Pospuestos',
      count: summaryStats.postponedProjects,
      barColor: 'bg-sky-500',
      textColor: 'text-sky-600 dark:text-sky-400',
      activeRing: 'border-sky-500 bg-sky-500/10',
      icon: Clock,
    },
    {
      status: 'Cancelado',
      label: 'Cancelados',
      count: summaryStats.canceledProjects,
      barColor: 'bg-zinc-400',
      textColor: 'text-muted-foreground',
      activeRing: 'border-zinc-500 bg-zinc-500/10',
      icon: Ban,
    },
    {
      status: 'Sin Ejecución',
      label: 'Sin Ejecución',
      count: summaryStats.noProgressProjects,
      barColor: 'bg-red-500',
      textColor: 'text-red-600 dark:text-red-400',
      activeRing: 'border-red-500 bg-red-500/10',
      icon: PauseCircle,
    },
  ];

  const totalCount = Math.max(summaryStats.totalProjects, 1);

  return (
    <div className="space-y-3">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-t-2 border-t-primary/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Proyectos
            </CardTitle>
            <Briefcase className="h-4 w-4 text-primary/70" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{summaryStats.totalProjects}</div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {activeTab === 'overview'
                ? 'Total de proyectos en el POA'
                : `Con actividad en el Trimestre ${activeTab}`}
            </p>
          </CardContent>
        </Card>

        <Card className="border-t-2 border-t-emerald-500/80">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Progreso General
            </CardTitle>
            <Percent className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              {summaryStats.overallProgress.toFixed(2)}%
            </div>
            <Progress value={summaryStats.overallProgress} className="mt-2 h-2" />
          </CardContent>
        </Card>

        <Card className="border-t-2 border-t-blue-500/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Metas Programadas
            </CardTitle>
            <Target className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{summaryGoals.programmed}</div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {activeTab === 'overview'
                ? 'Sub-productos con programación anual'
                : `Con programación en Trimestre ${activeTab}`}
            </p>
          </CardContent>
        </Card>

        <Card className="border-t-2 border-t-amber-500/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              No Programadas
            </CardTitle>
            <ListChecks className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{summaryGoals.unprogrammed}</div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {activeTab === 'overview'
                ? 'Ejecutadas sin programación anual'
                : `Ejecutadas sin prog. en Trimestre ${activeTab}`}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Distribución por Estado (clic para filtrar)
            </span>
            {activeStatusFilter !== 'all' && onStatusSelect && (
              <button
                type="button"
                onClick={() => onStatusSelect('all')}
                className="text-xs font-medium text-primary hover:underline"
              >
                Mostrar todos los estados
              </button>
            )}
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted flex">
            {statusItems.map((item) => {
              if (item.count <= 0) return null;
              const widthPct = (item.count / totalCount) * 100;
              return (
                <div
                  key={item.status}
                  className={cn(item.barColor, 'h-full transition-all duration-300')}
                  style={{ width: `${widthPct}%` }}
                  title={`${item.label}: ${item.count} (${widthPct.toFixed(1)}%)`}
                />
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {statusItems.map((item) => {
              const Icon = item.icon;
              const isSelected = activeStatusFilter === item.status;
              return (
                <button
                  key={item.status}
                  type="button"
                  onClick={() =>
                    onStatusSelect?.(isSelected ? 'all' : item.status)
                  }
                  aria-pressed={isSelected}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left transition-colors',
                    onStatusSelect ? 'cursor-pointer hover:bg-muted/60' : 'cursor-default',
                    isSelected ? item.activeRing : 'bg-background'
                  )}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Icon className={cn('h-3.5 w-3.5 shrink-0', item.textColor)} />
                    <span className="text-xs font-medium truncate">{item.label}</span>
                  </div>
                  <span className={cn('text-sm font-bold tabular-nums shrink-0', item.textColor)}>
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
