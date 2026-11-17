'use client';

import { useMemo, useState } from 'react';
import { FileSpreadsheet, Upload } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { AccountingAccount, BudgetItem } from '@/lib/types';

interface BudgetItemsImportDialogProps {
  accountingAccounts: AccountingAccount[];
  onImport: (items: BudgetItem[]) => void;
}

function parseRows(raw: string, accountingAccounts: AccountingAccount[]): BudgetItem[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const items: BudgetItem[] = [];

  for (const line of lines) {
    // Support tab-delimited (Excel copy/paste), semicolon, or comma
    const delimiter = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',';
    const cols = line.split(delimiter).map((c) => c.trim().replace(/^"|"$/g, ''));

    if (cols.length < 2) continue;

    // Skip obvious header lines
    const firstLower = cols[0].toLowerCase();
    if (
      firstLower === 'auxiliar' ||
      firstLower === 'denominación' ||
      firstLower === 'denominacion' ||
      firstLower === 'cuenta'
    ) {
      continue;
    }

    let accountId = '';
    let name = '';
    let detail = '';
    let quantity = 1;
    let unitPrice = 0;

    if (cols.length >= 5) {
      accountId = cols[0];
      name = cols[1];
      detail = cols[2];
      quantity = Math.max(1, Number(cols[3].replace(/[^0-9.-]/g, '')) || 1);
      unitPrice = Math.max(0, Number(cols[4].replace(/[^0-9.-]/g, '')) || 0);
    } else if (cols.length === 4) {
      // Name | Detail | Qty | Price
      name = cols[0];
      detail = cols[1];
      quantity = Math.max(1, Number(cols[2].replace(/[^0-9.-]/g, '')) || 1);
      unitPrice = Math.max(0, Number(cols[3].replace(/[^0-9.-]/g, '')) || 0);
    } else if (cols.length === 3) {
      // Name | Qty | Price
      name = cols[0];
      detail = cols[0];
      quantity = Math.max(1, Number(cols[1].replace(/[^0-9.-]/g, '')) || 1);
      unitPrice = Math.max(0, Number(cols[2].replace(/[^0-9.-]/g, '')) || 0);
    } else {
      name = cols[0];
      detail = cols[0];
      unitPrice = Math.max(0, Number(cols[1].replace(/[^0-9.-]/g, '')) || 0);
    }

    if (accountId && !name) {
      const matched = accountingAccounts.find((a) => a.id === accountId);
      if (matched) name = matched.name;
    } else if (!accountId && name) {
      const matched = accountingAccounts.find(
        (a) => a.name.toLowerCase() === name.toLowerCase()
      );
      if (matched) accountId = matched.id;
    }

    if (!name.trim()) continue;

    items.push({
      accountId,
      name: name.trim(),
      detail: (detail || name).trim(),
      quantity,
      unitPrice,
      total: quantity * unitPrice,
    });
  }

  return items;
}

export function BudgetItemsImportDialog({
  accountingAccounts,
  onImport,
}: BudgetItemsImportDialogProps) {
  const [open, setOpen] = useState(false);
  const [rawText, setRawText] = useState('');

  const parsedItems = useMemo(
    () => parseRows(rawText, accountingAccounts),
    [rawText, accountingAccounts]
  );

  const handleConfirm = () => {
    if (parsedItems.length === 0) return;
    onImport(parsedItems);
    setRawText('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          <FileSpreadsheet className="mr-2 h-4 w-4" />
          Importar desde Excel / CSV
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Importación Masiva de Rubros</DialogTitle>
          <DialogDescription>
            Copie filas directamente desde Excel o CSV en el orden:{' '}
            <span className="font-mono text-xs text-foreground">
              Auxiliar | Denominación | Detalle | Cantidad | Precio Unit.
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Textarea
            rows={5}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={`2.2.8.7.06\tServicios técnicos\tAlquiler de sonido\t2\t45000\n2.3.1.1.01\tAlimentos y bebidas\tRefrigerios taller\t30\t450`}
            className="font-mono text-xs"
          />

          {parsedItems.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Vista previa ({parsedItems.length}{' '}
                {parsedItems.length === 1 ? 'rubro detectado' : 'rubros detectados'}):
              </p>
              <div className="max-h-48 overflow-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Auxiliar</TableHead>
                      <TableHead className="text-xs">Denominación</TableHead>
                      <TableHead className="text-xs">Detalle</TableHead>
                      <TableHead className="text-xs text-center">Cant.</TableHead>
                      <TableHead className="text-xs text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedItems.map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="font-mono text-xs">{item.accountId || '-'}</TableCell>
                        <TableCell className="text-xs">{item.name}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{item.detail}</TableCell>
                        <TableCell className="text-xs text-center tabular-nums">
                          {item.quantity}
                        </TableCell>
                        <TableCell className="text-xs text-right tabular-nums font-medium">
                          {new Intl.NumberFormat('es-DO', {
                            style: 'currency',
                            currency: 'DOP',
                          }).format(item.total)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleConfirm} disabled={parsedItems.length === 0}>
            <Upload className="mr-2 h-4 w-4" />
            Importar {parsedItems.length > 0 ? `(${parsedItems.length})` : ''}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
