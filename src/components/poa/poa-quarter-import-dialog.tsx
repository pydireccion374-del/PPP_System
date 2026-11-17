'use client';

import { useMemo, useState } from 'react';
import { FileSpreadsheet, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import type { Project, SubProduct } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';

export interface ParsedPoaQuarterUpdate {
  projectId: string;
  projectName: string;
  subProductId: string;
  subProductName: string;
  programmed?: number;
  executed?: number;
  observation?: string;
}

interface PoaQuarterImportDialogProps {
  quarter: 1 | 2 | 3 | 4;
  projects: Project[];
  onApplyImport: (updates: ParsedPoaQuarterUpdate[]) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTrigger?: boolean;
}

function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function PoaQuarterImportDialog({
  quarter,
  projects,
  onApplyImport,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  showTrigger = true,
}: PoaQuarterImportDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = controlledOnOpenChange ?? setInternalOpen;
  const [rawText, setRawText] = useState('');

  const { matched, unmatchedCount } = useMemo(() => {
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const catalog: Array<{
      projectId: string;
      projectName: string;
      normProj: string;
      subProductId: string;
      subProductName: string;
      normSp: string;
    }> = [];

    projects.forEach((p) => {
      const subs =
        p.subProducts && p.subProducts.length > 0
          ? p.subProducts
          : [{ id: 'default', name: 'N/A' } as SubProduct];
      subs.forEach((sp) => {
        catalog.push({
          projectId: p.id,
          projectName: p.name,
          normProj: normalizeText(p.name),
          subProductId: sp.id,
          subProductName: sp.name || 'N/A',
          normSp: normalizeText(sp.name || 'N/A'),
        });
      });
    });

    const parsed: ParsedPoaQuarterUpdate[] = [];
    let unmatched = 0;

    for (const line of lines) {
      const delimiter = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',';
      const cols = line.split(delimiter).map((c) => c.trim().replace(/^"|"$/g, ''));
      if (cols.length < 3) continue;

      const firstNorm = normalizeText(cols[0]);
      if (firstNorm === 'proyecto' || firstNorm === 'project') continue;

      // Support:
      // 4+ cols: Proyecto | Sub-Producto | Programado | Ejecutado | [Observacion]
      // 3 cols:  Sub-Producto | Programado | Ejecutado
      let projQuery = '';
      let spQuery = '';
      let progRaw = '';
      let execRaw = '';
      let obsRaw = '';

      if (cols.length >= 4) {
        projQuery = normalizeText(cols[0]);
        spQuery = normalizeText(cols[1]);
        progRaw = cols[2];
        execRaw = cols[3];
        obsRaw = cols[4] || '';
      } else {
        spQuery = normalizeText(cols[0]);
        progRaw = cols[1];
        execRaw = cols[2];
      }

      const candidate = catalog.find((entry) => {
        const spMatch =
          entry.normSp === spQuery ||
          (spQuery.length >= 4 && entry.normSp.includes(spQuery));
        if (!spMatch) return false;
        if (!projQuery) return true;
        return (
          entry.normProj === projQuery ||
          (projQuery.length >= 4 && entry.normProj.includes(projQuery))
        );
      });

      if (!candidate) {
        unmatched++;
        continue;
      }

      const progVal = Number(progRaw.replace(/[^0-9.-]/g, ''));
      const execVal = Number(execRaw.replace(/[^0-9.-]/g, ''));

      parsed.push({
        projectId: candidate.projectId,
        projectName: candidate.projectName,
        subProductId: candidate.subProductId,
        subProductName: candidate.subProductName,
        programmed: Number.isNaN(progVal) || progRaw === '' ? undefined : Math.max(0, progVal),
        executed: Number.isNaN(execVal) || execRaw === '' ? undefined : Math.max(0, execVal),
        observation: obsRaw ? obsRaw : undefined,
      });
    }

    return { matched: parsed, unmatchedCount: unmatched };
  }, [rawText, projects]);

  const handleConfirm = () => {
    if (matched.length === 0) return;
    onApplyImport(matched);
    setRawText('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {showTrigger && (
        <DialogTrigger asChild>
          <Button type="button" variant="outline" size="sm" className="h-7 text-xs">
            <FileSpreadsheet className="mr-1.5 h-3.5 w-3.5" />
            Importar Excel / CSV
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Importar Avance — Trimestre {quarter}</DialogTitle>
          <DialogDescription>
            Pegue filas copiadas desde Excel en el orden:{' '}
            <span className="font-mono text-xs text-foreground">
              Proyecto | Sub-Producto | Programado | Ejecutado | Observación (opcional)
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Textarea
            rows={5}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={`Festival Nacional de Teatro\tObras presentadas\t12\t12\tEjecución completada según cronograma`}
            className="font-mono text-xs"
          />

          {(matched.length > 0 || unmatchedCount > 0) && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {matched.length} coincidencia(s) lista(s) para aplicar
                </span>
                {unmatchedCount > 0 && (
                  <span className="inline-flex items-center gap-1 font-medium text-amber-600">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {unmatchedCount} fila(s) sin coincidencia exacta
                  </span>
                )}
              </div>

              {matched.length > 0 && (
                <div className="max-h-48 overflow-auto rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Proyecto</TableHead>
                        <TableHead className="text-xs">Sub-Producto</TableHead>
                        <TableHead className="text-xs text-center">Prog.</TableHead>
                        <TableHead className="text-xs text-center">Ejec.</TableHead>
                        <TableHead className="text-xs">Obs.</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {matched.map((item, idx) => (
                        <TableRow key={`${item.projectId}-${item.subProductId}-${idx}`}>
                          <TableCell className="text-xs font-medium max-w-[160px] truncate">
                            {item.projectName}
                          </TableCell>
                          <TableCell className="text-xs max-w-[180px] truncate">
                            {item.subProductName}
                          </TableCell>
                          <TableCell className="text-xs text-center tabular-nums">
                            {item.programmed ?? '—'}
                          </TableCell>
                          <TableCell className="text-xs text-center tabular-nums font-medium">
                            {item.executed ?? '—'}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-[140px] truncate">
                            {item.observation || '—'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleConfirm} disabled={matched.length === 0}>
            <Upload className="mr-2 h-4 w-4" />
            Aplicar ({matched.length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
