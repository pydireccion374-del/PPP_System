'use client';

import { useMemo } from 'react';
import { Layers } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { isMissionArea, type ProjectProgressInfo } from '@/lib/poa-calculations';

interface PoaChartsPanelProps {
  projectProgressData: ProjectProgressInfo[];
}

export function PoaChartsPanel({ projectProgressData }: PoaChartsPanelProps) {
  const areaTypeComparison = useMemo(() => {
    const active = projectProgressData.filter(
      (p) => p.status !== 'Cancelado' && p.status !== 'Pospuesto'
    );
    const mission = active.filter((p) => isMissionArea(p.area));
    const transversal = active.filter((p) => !isMissionArea(p.area));

    const avg = (list: ProjectProgressInfo[]) =>
      list.length > 0
        ? Math.min(list.reduce((s, p) => s + p.progress, 0) / list.length, 100)
        : 0;

    return {
      missionCount: mission.length,
      missionAvg: avg(mission),
      missionCompleted: mission.filter((p) => p.status === 'Completado').length,
      transversalCount: transversal.length,
      transversalAvg: avg(transversal),
      transversalCompleted: transversal.filter((p) => p.status === 'Completado').length,
    };
  }, [projectProgressData]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="text-sm font-semibold">
              Misionales vs. Transversales
            </CardTitle>
            <CardDescription className="text-xs">
              Avance promedio de proyectos activos por clasificación de área.
            </CardDescription>
          </div>
          <Layers className="h-4 w-4 text-muted-foreground shrink-0" />
        </div>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-2 pt-1">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">Áreas Misionales</span>
            <span className="tabular-nums font-bold text-primary">
              {areaTypeComparison.missionAvg.toFixed(1)}%
            </span>
          </div>
          <Progress value={areaTypeComparison.missionAvg} className="h-2.5" />
          <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
            <span>{areaTypeComparison.missionCount} proyectos activos</span>
            <span>{areaTypeComparison.missionCompleted} completados</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">Áreas Transversales</span>
            <span className="tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
              {areaTypeComparison.transversalAvg.toFixed(1)}%
            </span>
          </div>
          <Progress value={areaTypeComparison.transversalAvg} className="h-2.5" />
          <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
            <span>{areaTypeComparison.transversalCount} proyectos activos</span>
            <span>{areaTypeComparison.transversalCompleted} completados</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
