'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import { areaAcronyms, type ProjectImportInputItem, type ProjectImportResult } from '@/lib/data';
import type { Area, AreaDetails, Project } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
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

interface ProjectsImportDialogProps {
  projects: Project[];
  areas: AreaDetails[];
  defaultYear: number;
  yearFilter: string;
  onImportComplete: () => Promise<void> | void;
}

type ColumnField =
  | 'projectId'
  | 'year'
  | 'area'
  | 'name'
  | 'assignedAmount'
  | 'strategicAxis'
  | 'strategicObjective'
  | 'igpProduct'
  | 'budgetProgram'
  | 'subProductId'
  | 'subProductName'
  | 'unitOfMeasure'
  | 'annualGoal';

interface ParsedPreviewItem extends ProjectImportInputItem {
  action: 'create' | 'update';
  newSubCount: number;
  updateSubCount: number;
}

function normalizeHeader(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function normalizeLookup(value: unknown): string {
  return String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function detectColumnField(headerText: string): ColumnField | null {
  const h = normalizeHeader(headerText);
  if (!h) return null;

  if (h === 'id proyecto' || h === 'project id' || h === 'projectid') return 'projectId';
  if (h === 'ano' || h === 'anio' || h === 'year' || h === 'ejercicio') return 'year';
  if (h === 'area' || h === 'dependencia' || h === 'unidad organizativa') return 'area';
  if (
    h === 'proyecto' ||
    h === 'nombre proyecto' ||
    h === 'nombre del proyecto' ||
    h === 'producto institucional' ||
    h === 'project'
  ) {
    return 'name';
  }
  if (
    h === 'monto asignado' ||
    h === 'presupuesto asignado' ||
    h === 'presupuesto' ||
    h === 'monto' ||
    h === 'assignedamount'
  ) {
    return 'assignedAmount';
  }
  if (h === 'eje estrategico' || h === 'eje') return 'strategicAxis';
  if (h === 'objetivo estrategico' || h === 'objetivo') return 'strategicObjective';
  if (h === 'producto igp' || h === 'clasificacion igp' || h === 'igp') return 'igpProduct';
  if (h === 'programa presupuestario' || h === 'programa') return 'budgetProgram';
  if (
    h === 'id subproducto' ||
    h === 'id sub producto' ||
    h === 'subproductid' ||
    h === 'subproduct id'
  ) {
    return 'subProductId';
  }
  if (
    h === 'subproducto' ||
    h === 'sub producto' ||
    h === 'nombre subproducto' ||
    h === 'nombre sub producto'
  ) {
    return 'subProductName';
  }
  if (h === 'unidad de medida' || h === 'ud medida' || h === 'unidad' || h === 'medida') {
    return 'unitOfMeasure';
  }
  if (h === 'meta anual' || h === 'meta' || h === 'annualgoal') return 'annualGoal';

  return null;
}

function parseNumericCell(raw: unknown): number | undefined {
  if (raw === null || raw === undefined) return undefined;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : undefined;
  const str = String(raw).trim();
  if (!str || str.toUpperCase() === 'N/A') return undefined;

  // Handle formatted currency strings like "RD$ 1,250,000.50" or "1250000"
  let cleaned = str.replace(/[^0-9.,-]/g, '');
  if (!cleaned) return undefined;

  const commaCount = (cleaned.match(/,/g) || []).length;
  const dotCount = (cleaned.match(/\./g) || []).length;

  if (commaCount > 0 && dotCount > 0) {
    // Assume comma is thousands separator when dot comes after last comma
    if (cleaned.lastIndexOf('.') > cleaned.lastIndexOf(',')) {
      cleaned = cleaned.replace(/,/g, '');
    } else {
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    }
  } else if (commaCount === 1 && dotCount === 0) {
    const decimals = cleaned.split(',')[1];
    cleaned = decimals.length === 3 ? cleaned.replace(',', '') : cleaned.replace(',', '.');
  } else if (commaCount > 1) {
    cleaned = cleaned.replace(/,/g, '');
  }

  const num = Number(cleaned);
  return Number.isFinite(num) ? num : undefined;
}

export function ProjectsImportDialog({
  projects,
  areas,
  defaultYear,
  yearFilter,
  onImportComplete,
}: ProjectsImportDialogProps) {
  const [open, setOpen] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [rawRows, setRawRows] = useState<unknown[][]>([]);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fileParseError, setFileParseError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { toast } = useToast();

  const areaByLookup = useMemo(() => {
    const map = new Map<string, Area>();
    areas.forEach((a) => {
      map.set(normalizeLookup(a.name), a.name);
    });
    Object.entries(areaAcronyms).forEach(([fullName, acronym]) => {
      map.set(normalizeLookup(acronym), fullName as Area);
    });
    return map;
  }, [areas]);

  const { previewItems, validationErrors, stats } = useMemo(() => {
    if (rawRows.length === 0) {
      return {
        previewItems: [] as ParsedPreviewItem[],
        validationErrors: [] as string[],
        stats: {
          createProjects: 0,
          updateProjects: 0,
          createSubProducts: 0,
          updateSubProducts: 0,
        },
      };
    }

    const errors: string[] = [];

    // Locate header row (first non-empty row that contains recognizable column headers)
    let headerIdx = -1;
    let colMap = new Map<number, ColumnField>();

    for (let r = 0; r < Math.min(rawRows.length, 10); r++) {
      const row = rawRows[r] || [];
      const candidateMap = new Map<number, ColumnField>();
      row.forEach((cell, idx) => {
        const field = detectColumnField(String(cell ?? ''));
        if (field) candidateMap.set(idx, field);
      });
      const fieldsSet = new Set(candidateMap.values());
      if (fieldsSet.has('name') || (fieldsSet.has('area') && fieldsSet.size >= 2)) {
        headerIdx = r;
        colMap = candidateMap;
        break;
      }
    }

    if (headerIdx === -1) {
      return {
        previewItems: [],
        validationErrors: [
          'No se detectó una fila de encabezados válida. Descargue la plantilla para verificar los nombres de columna.',
        ],
        stats: {
          createProjects: 0,
          updateProjects: 0,
          createSubProducts: 0,
          updateSubProducts: 0,
        },
      };
    }

    const fieldsPresent = new Set(colMap.values());
    if (!fieldsPresent.has('name')) {
      errors.push('Falta la columna requerida "Proyecto".');
    }
    if (!fieldsPresent.has('area')) {
      errors.push('Falta la columna requerida "Área".');
    }
    if (errors.length > 0) {
      return {
        previewItems: [],
        validationErrors: errors,
        stats: {
          createProjects: 0,
          updateProjects: 0,
          createSubProducts: 0,
          updateSubProducts: 0,
        },
      };
    }

    const existingById = new Map<string, Project>();
    const existingByYearName = new Map<string, Project>();
    projects.forEach((p) => {
      existingById.set(p.id, p);
      const yr = p.year ?? defaultYear;
      existingByYearName.set(`${yr}::${normalizeLookup(p.name)}`, p);
    });

    const grouped = new Map<string, ProjectImportInputItem>();
    let lastProjectGroupKey: string | null = null;

    for (let r = headerIdx + 1; r < rawRows.length; r++) {
      const row = rawRows[r] || [];
      const isRowEmpty = row.every((cell) => String(cell ?? '').trim() === '');
      if (isRowEmpty) continue;

      const rowNum = r + 1;
      const getVal = (field: ColumnField): unknown => {
        for (const [colIdx, mapped] of colMap.entries()) {
          if (mapped === field) return row[colIdx];
        }
        return undefined;
      };

      const rawProjId = String(getVal('projectId') ?? '').trim();
      const rawName = String(getVal('name') ?? '').trim().replace(/\s+/g, ' ');
      const rawArea = String(getVal('area') ?? '').trim();
      const rawYear = parseNumericCell(getVal('year'));
      const rawSubName = String(getVal('subProductName') ?? '').trim().replace(/\s+/g, ' ');
      const rawSubId = String(getVal('subProductId') ?? '').trim();

      // If project name is empty but subProductName exists and previous row had a project, attach to last project
      if (!rawName && rawSubName && lastProjectGroupKey && grouped.has(lastProjectGroupKey)) {
        const parent = grouped.get(lastProjectGroupKey)!;
        const unitOfMeasure = String(getVal('unitOfMeasure') ?? '').trim();
        const annualGoal = parseNumericCell(getVal('annualGoal'));
        if (getVal('annualGoal') !== undefined && String(getVal('annualGoal')).trim() !== '' && annualGoal === undefined) {
          errors.push(`Fila ${rowNum}: "Meta Anual" debe ser un número válido.`);
          continue;
        }
        parent.subProducts.push({
          subProductId: rawSubId || undefined,
          name: rawSubName,
          unitOfMeasure: unitOfMeasure || undefined,
          annualGoal,
        });
        continue;
      }

      if (!rawName) {
        errors.push(`Fila ${rowNum}: falta el nombre del proyecto.`);
        continue;
      }

      const year = rawYear !== undefined ? Math.round(rawYear) : defaultYear;
      if (year < 2000 || year > 2100) {
        errors.push(`Fila ${rowNum}: el año "${year}" está fuera de rango (2000–2100).`);
        continue;
      }

      // Check if existing project can supply default area if area cell is blank
      const existingMatch =
        (rawProjId ? existingById.get(rawProjId) : undefined) ||
        existingByYearName.get(`${year}::${normalizeLookup(rawName)}`);

      let resolvedArea: Area | undefined;
      if (rawArea) {
        resolvedArea = areaByLookup.get(normalizeLookup(rawArea));
        if (!resolvedArea) {
          errors.push(`Fila ${rowNum}: área no reconocida "${rawArea}".`);
          continue;
        }
      } else if (existingMatch) {
        resolvedArea = existingMatch.area;
      } else {
        errors.push(`Fila ${rowNum}: falta el "Área" para el proyecto nuevo "${rawName}".`);
        continue;
      }

      const rawAssigned = getVal('assignedAmount');
      const assignedAmount = parseNumericCell(rawAssigned);
      if (rawAssigned !== undefined && String(rawAssigned).trim() !== '' && assignedAmount === undefined) {
        errors.push(`Fila ${rowNum}: "Monto Asignado" no es un número válido.`);
        continue;
      }
      if (assignedAmount !== undefined && assignedAmount < 0) {
        errors.push(`Fila ${rowNum}: "Monto Asignado" no puede ser negativo.`);
        continue;
      }

      const rawGoal = getVal('annualGoal');
      const annualGoal = parseNumericCell(rawGoal);
      if (rawGoal !== undefined && String(rawGoal).trim() !== '' && annualGoal === undefined) {
        errors.push(`Fila ${rowNum}: "Meta Anual" no es un número válido.`);
        continue;
      }
      if (annualGoal !== undefined && annualGoal < 0) {
        errors.push(`Fila ${rowNum}: "Meta Anual" no puede ser negativa.`);
        continue;
      }

      const groupKey = rawProjId
        ? `id:${rawProjId}`
        : `yr:${year}::${normalizeLookup(rawName)}`;

      if (!grouped.has(groupKey)) {
        grouped.set(groupKey, {
          projectId: rawProjId || undefined,
          year,
          area: resolvedArea,
          name: rawName,
          assignedAmount,
          strategicAxis: String(getVal('strategicAxis') ?? '').trim() || undefined,
          strategicObjective: String(getVal('strategicObjective') ?? '').trim() || undefined,
          igpProduct: String(getVal('igpProduct') ?? '').trim() || undefined,
          budgetProgram: String(getVal('budgetProgram') ?? '').trim() || undefined,
          subProducts: [],
        });
      } else {
        const current = grouped.get(groupKey)!;
        if (current.assignedAmount === undefined && assignedAmount !== undefined) {
          current.assignedAmount = assignedAmount;
        }
      }

      lastProjectGroupKey = groupKey;

      if (rawSubName) {
        const target = grouped.get(groupKey)!;
        const alreadyAdded = target.subProducts.some((sp) =>
          rawSubId && sp.subProductId
            ? sp.subProductId === rawSubId
            : normalizeLookup(sp.name) === normalizeLookup(rawSubName)
        );
        if (!alreadyAdded) {
          target.subProducts.push({
            subProductId: rawSubId || undefined,
            name: rawSubName,
            unitOfMeasure: String(getVal('unitOfMeasure') ?? '').trim() || undefined,
            annualGoal,
          });
        }
      }
    }

    let createProjects = 0;
    let updateProjects = 0;
    let createSubProducts = 0;
    let updateSubProducts = 0;

    const preview: ParsedPreviewItem[] = Array.from(grouped.values()).map((item) => {
      const existing =
        (item.projectId ? existingById.get(item.projectId) : undefined) ||
        existingByYearName.get(`${item.year}::${normalizeLookup(item.name)}`);

      const action = existing ? 'update' : 'create';
      if (action === 'create') createProjects++;
      else updateProjects++;

      let newSubCount = 0;
      let updateSubCount = 0;

      const existingSubs = existing?.subProducts || [];
      const subById = new Map(existingSubs.map((s) => [s.id, s]));
      const subByName = new Map(existingSubs.map((s) => [normalizeLookup(s.name), s]));

      item.subProducts.forEach((sp) => {
        const spMatch =
          (sp.subProductId ? subById.get(sp.subProductId) : undefined) ||
          subByName.get(normalizeLookup(sp.name));
        if (spMatch) {
          updateSubCount++;
          updateSubProducts++;
        } else {
          newSubCount++;
          createSubProducts++;
        }
      });

      return {
        ...item,
        action,
        newSubCount,
        updateSubCount,
      };
    });

    return {
      previewItems: preview,
      validationErrors: errors,
      stats: {
        createProjects,
        updateProjects,
        createSubProducts,
        updateSubProducts,
      },
    };
  }, [rawRows, projects, defaultYear, areaByLookup]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileParseError(null);
    setIsReadingFile(true);
    setFileName(file.name);

    try {
      const XLSX = await import('xlsx');
      const lower = file.name.toLowerCase();

      let workbook;
      if (lower.endsWith('.csv') || lower.endsWith('.tsv') || lower.endsWith('.txt')) {
        const text = await file.text();
        workbook = XLSX.read(text, { type: 'string' });
      } else {
        const buffer = await file.arrayBuffer();
        workbook = XLSX.read(buffer, { type: 'array' });
      }

      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        throw new Error('El archivo no contiene hojas de cálculo.');
      }
      const worksheet = workbook.Sheets[firstSheetName];
      const rows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
        header: 1,
        defval: '',
        raw: true,
      });
      setRawRows(rows);
    } catch (err) {
      setRawRows([]);
      setFileParseError(
        err instanceof Error ? err.message : 'No se pudo leer el archivo seleccionado.'
      );
    } finally {
      setIsReadingFile(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const XLSX = await import('xlsx');
      const sampleArea = areas[0]?.name || 'Dirección de Planificación y Desarrollo';
      const rows = [
        [
          'Año',
          'Área',
          'Proyecto',
          'Monto Asignado',
          'Eje Estratégico',
          'Objetivo Estratégico',
          'Producto IGP',
          'Programa Presupuestario',
          'Sub-producto',
          'Unidad de Medida',
          'Meta Anual',
        ],
        [
          defaultYear,
          sampleArea,
          '1.1 Ejemplo de Proyecto Institucional',
          500000,
          '1. Optimización de la Gestión Operativa',
          '1.2 Implementar sistema de gestión eficiente',
          'Gestión institucional fortalecida',
          'Programa 01 - Administración',
          'Informes trimestrales de seguimiento elaborados',
          'Informe',
          4,
        ],
        [
          defaultYear,
          sampleArea,
          '1.1 Ejemplo de Proyecto Institucional',
          500000,
          '1. Optimización de la Gestión Operativa',
          '1.2 Implementar sistema de gestión eficiente',
          'Gestión institucional fortalecida',
          'Programa 01 - Administración',
          'Talleres técnicos impartidos',
          'Taller',
          8,
        ],
      ];

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(rows);
      XLSX.utils.book_append_sheet(wb, ws, 'Plantilla Proyectos');
      XLSX.writeFile(wb, `Plantilla_Catalogo_Proyectos_${defaultYear}.xlsx`);
    } catch {
      toast({
        variant: 'destructive',
        title: 'Error al generar plantilla',
        description: 'No se pudo descargar la plantilla de Excel.',
      });
    }
  };

  const handleExportCurrentCatalog = async () => {
    try {
      const XLSX = await import('xlsx');
      const filtered =
        yearFilter === 'all'
          ? projects
          : projects.filter((p) => p.year?.toString() === yearFilter);

      const rows: (string | number)[][] = [
        [
          'ID Proyecto',
          'Año',
          'Área',
          'Proyecto',
          'Monto Asignado',
          'Eje Estratégico',
          'Objetivo Estratégico',
          'Producto IGP',
          'Programa Presupuestario',
          'ID Sub-producto',
          'Sub-producto',
          'Unidad de Medida',
          'Meta Anual',
        ],
      ];

      filtered.forEach((p) => {
        const subs = p.subProducts && p.subProducts.length > 0 ? p.subProducts : [null];
        subs.forEach((sp) => {
          rows.push([
            p.id,
            p.year ?? defaultYear,
            p.area,
            p.name,
            p.assignedAmount ?? 0,
            p.strategicAxis || '',
            p.strategicObjective || '',
            p.igpProduct || '',
            p.budgetProgram || '',
            sp ? sp.id : '',
            sp ? sp.name : '',
            sp ? sp.unitOfMeasure || '' : '',
            sp && sp.annualGoal !== undefined ? sp.annualGoal : '',
          ]);
        });
      });

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(rows);
      XLSX.utils.book_append_sheet(wb, ws, 'Catalogo Actual');
      XLSX.writeFile(wb, `Catalogo_Proyectos_${yearFilter === 'all' ? 'Todos' : yearFilter}.xlsx`);
    } catch {
      toast({
        variant: 'destructive',
        title: 'Error al exportar catálogo',
        description: 'No se pudo exportar el catálogo actual a Excel.',
      });
    }
  };

  const handleResetFile = () => {
    setFileName(null);
    setRawRows([]);
    setFileParseError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleConfirmImport = async () => {
    if (previewItems.length === 0 || validationErrors.length > 0) return;

    setIsSubmitting(true);
    try {
      const payloadItems: ProjectImportInputItem[] = previewItems.map(
        ({ action: _a, newSubCount: _n, updateSubCount: _u, ...rest }) => rest
      );

      const res = await fetch('/api/projects/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: payloadItems }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Error al importar los proyectos.');
      }

      const result = data as ProjectImportResult;
      toast({
        title: 'Base de datos actualizada',
        description: `Proyectos: ${result.createdProjects} creados, ${result.updatedProjects} actualizados. Sub-productos: ${result.createdSubProducts} creados, ${result.updatedSubProducts} actualizados.`,
      });

      await onImportComplete();
      handleResetFile();
      setOpen(false);
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Error al importar',
        description:
          err instanceof Error ? err.message : 'No se pudieron guardar los cambios.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen && !isSubmitting) {
          handleResetFile();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="mr-2 h-4 w-4" />
          Importar CSV / Excel
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            Importar o Actualizar Catálogo desde CSV / Excel
          </DialogTitle>
          <DialogDescription>
            Cargue un archivo <strong>.xlsx</strong>, <strong>.xls</strong> o <strong>.csv</strong>{' '}
            con una fila por sub-producto (repitiendo el nombre del proyecto). Se crearán o
            actualizarán los registros incluidos sin eliminar los existentes.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto pr-1 flex-1">
          {/* ── Template & Export helpers ── */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 p-3">
            <div className="text-xs text-muted-foreground">
              Para actualizar proyectos existentes con seguridad, exporte el catálogo actual, edítelo
              en Excel y vuelva a subirlo aquí.
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button type="button" variant="outline" size="sm" onClick={handleDownloadTemplate}>
                <Download className="mr-1.5 h-3.5 w-3.5" />
                Plantilla (.xlsx)
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={handleExportCurrentCatalog}>
                <FileSpreadsheet className="mr-1.5 h-3.5 w-3.5" />
                Exportar Catálogo Actual
              </Button>
            </div>
          </div>

          {/* ── File input ── */}
          <div className="rounded-lg border border-dashed p-5 text-center space-y-3 bg-card">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.tsv"
              onChange={handleFileChange}
              className="hidden"
              id="projects-import-file"
            />
            {!fileName ? (
              <div className="flex flex-col items-center gap-2">
                <Upload className="h-8 w-8 text-muted-foreground/70" />
                <div className="text-sm font-medium">
                  Seleccione un archivo Excel (.xlsx, .xls) o CSV (.csv)
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isReadingFile}
                >
                  {isReadingFile ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Leyendo archivo...
                    </>
                  ) : (
                    'Elegir Archivo'
                  )}
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 px-2">
                <div className="flex items-center gap-2 text-sm font-medium truncate">
                  <FileSpreadsheet className="h-4 w-4 text-primary shrink-0" />
                  <span className="truncate">{fileName}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isSubmitting}
                  >
                    Cambiar archivo
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={handleResetFile}
                    disabled={isSubmitting}
                    aria-label="Quitar archivo"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>

          {fileParseError && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{fileParseError}</span>
            </div>
          )}

          {validationErrors.length > 0 && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive space-y-1">
              <div className="font-semibold flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4" />
                Se encontraron {validationErrors.length} problema(s) que debe corregir antes de importar:
              </div>
              <ul className="list-disc pl-5 space-y-0.5 max-h-32 overflow-y-auto">
                {validationErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {previewItems.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <CheckCircle2 className="mr-1 h-3 w-3" />
                  {stats.createProjects} proyecto(s) nuevo(s)
                </Badge>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300">
                  {stats.updateProjects} proyecto(s) a actualizar
                </Badge>
                <Badge variant="secondary">
                  {stats.createSubProducts} sub-producto(s) nuevo(s) · {stats.updateSubProducts} a actualizar
                </Badge>
              </div>

              <div className="rounded-lg border overflow-hidden">
                <div className="max-h-64 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[100px]">Acción</TableHead>
                        <TableHead className="w-[70px]">Año</TableHead>
                        <TableHead>Proyecto</TableHead>
                        <TableHead>Área</TableHead>
                        <TableHead className="text-right">Monto</TableHead>
                        <TableHead className="text-center">Sub-productos</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {previewItems.map((item, idx) => (
                        <TableRow key={`${item.name}-${idx}`}>
                          <TableCell>
                            <Badge
                              variant={item.action === 'create' ? 'default' : 'secondary'}
                              className="text-[10px]"
                            >
                              {item.action === 'create' ? 'Crear' : 'Actualizar'}
                            </Badge>
                          </TableCell>
                          <TableCell className="tabular-nums text-xs">{item.year}</TableCell>
                          <TableCell className="font-medium text-xs max-w-[240px] truncate" title={item.name}>
                            {item.name}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-[180px] truncate" title={item.area}>
                            {item.area}
                          </TableCell>
                          <TableCell className="text-right text-xs tabular-nums">
                            {item.assignedAmount !== undefined
                              ? new Intl.NumberFormat('es-DO', {
                                  style: 'currency',
                                  currency: 'DOP',
                                }).format(item.assignedAmount)
                              : 'Sin cambios'}
                          </TableCell>
                          <TableCell className="text-center text-xs tabular-nums">
                            {item.subProducts.length > 0 ? (
                              <span>
                                {item.subProducts.length}{' '}
                                <span className="text-muted-foreground">
                                  ({item.newSubCount}N / {item.updateSubCount}A)
                                </span>
                              </span>
                            ) : (
                              <span className="text-muted-foreground">0</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="pt-2 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleConfirmImport}
            disabled={
              isSubmitting ||
              isReadingFile ||
              previewItems.length === 0 ||
              validationErrors.length > 0
            }
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Aplicando cambios...
              </>
            ) : (
              `Aplicar Importación (${previewItems.length} proyectos)`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
