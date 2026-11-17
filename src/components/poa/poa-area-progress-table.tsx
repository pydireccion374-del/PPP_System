'use client';

import { ChevronUp, Download, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

export interface AreaProgressItem {
  name: string;
  progress: number;
  totalProjects: number;
  completedProjects: number;
  inProgressProjects: number;
  delayedProjects: number;
  plannedProjects: number;
  noProgressProjects: number;
}

interface PoaAreaProgressTableProps {
  areaProgressData: AreaProgressItem[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onExport: () => void;
  selectedArea?: string;
  onSelectArea?: (areaName: string) => void;
}

export function PoaAreaProgressTable({
  areaProgressData,
  isOpen,
  onOpenChange,
  onExport,
  selectedArea = 'all',
  onSelectArea,
}: PoaAreaProgressTableProps) {
  return (
    <Collapsible open={isOpen} onOpenChange={onOpenChange} className="w-full">
      <Card>
        <CardHeader className="py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle className="text-base">Progreso General por Área</CardTitle>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  ({areaProgressData.length} {areaProgressData.length === 1 ? 'área' : 'áreas'})
                </span>
              </div>
              <CardDescription className="text-xs mt-0.5">
                Comparación del avance promedio de los proyectos activos. Haga clic en un área para
                filtrar la tabla de proyectos.
              </CardDescription>
            </div>
            <div className="flex items-center flex-shrink-0 gap-2">
              <Button variant="outline" size="sm" onClick={onExport}>
                <Download className="mr-2 h-4 w-4" />
                Exportar
              </Button>
              <CollapsibleTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <span className="text-xs">{isOpen ? 'Contraer' : 'Ver áreas'}</span>
                  <ChevronUp
                    className="h-4 w-4 transition-transform duration-200"
                    style={{ transform: `rotate(${isOpen ? 0 : -180}deg)` }}
                  />
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
        </CardHeader>
        <CollapsibleContent>
          <CardContent>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead>Área</TableHead>
                    <TableHead className="text-right w-[200px]">Progreso General</TableHead>
                    <TableHead className="text-center">Total</TableHead>
                    <TableHead className="text-center">Completados</TableHead>
                    <TableHead className="text-center">En Ejecución</TableHead>
                    <TableHead className="text-center">Planificados</TableHead>
                    <TableHead className="text-center">Retrasados</TableHead>
                    <TableHead className="text-center">Sin Avance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {areaProgressData.map((area) => {
                    const isSelected = selectedArea === area.name;
                    return (
                      <TableRow
                        key={area.name}
                        onClick={() => onSelectArea?.(isSelected ? 'all' : area.name)}
                        className={cn(
                          'transition-colors',
                          onSelectArea && 'cursor-pointer',
                          isSelected
                            ? 'bg-primary/10 hover:bg-primary/15'
                            : 'even:bg-muted/20 hover:bg-muted/40'
                        )}
                      >
                        <TableCell className="font-medium">{area.name}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <span className="tabular-nums font-medium">
                              {area.progress.toFixed(2)}%
                            </span>
                            <Progress value={area.progress} className="w-20" />
                          </div>
                        </TableCell>
                        <TableCell className="text-center font-bold tabular-nums">
                          {area.totalProjects}
                        </TableCell>
                        <TableCell className="text-center text-emerald-600 dark:text-emerald-400 font-bold tabular-nums">
                          {area.completedProjects}
                        </TableCell>
                        <TableCell className="text-center text-blue-600 dark:text-blue-400 font-bold tabular-nums">
                          {area.inProgressProjects}
                        </TableCell>
                        <TableCell className="text-center text-slate-600 dark:text-slate-300 font-bold tabular-nums">
                          {area.plannedProjects}
                        </TableCell>
                        <TableCell className="text-center text-amber-600 dark:text-amber-400 font-bold tabular-nums">
                          {area.delayedProjects}
                        </TableCell>
                        <TableCell className="text-center text-red-600 dark:text-red-400 font-bold tabular-nums">
                          {area.noProgressProjects}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {areaProgressData.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="py-10 text-center">
                        <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                          <Inbox className="h-7 w-7 opacity-40" />
                          <p className="text-sm font-medium text-foreground">
                            Sin datos de progreso por área
                          </p>
                          <p className="text-xs">
                            No hay proyectos que coincidan con los filtros seleccionados.
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
