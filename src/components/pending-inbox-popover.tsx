'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Bell, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import type { BudgetRequest } from '@/lib/types';

interface PendingInboxPopoverProps {
  requests: BudgetRequest[];
  yearFilter: string;
}

const formatDOP = (value: number) =>
  new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    maximumFractionDigits: 0,
  }).format(value);

export function PendingInboxPopover({ requests, yearFilter }: PendingInboxPopoverProps) {
  const [open, setOpen] = useState(false);

  const actionableRequests = useMemo(() => {
    return requests
      .filter((r) => {
        const isActionable =
          r.status === 'Pending' || r.status === 'En revisión' || r.status === 'Modificación';
        if (!isActionable) return false;
        if (yearFilter === 'all') return true;
        return new Date(r.createdAt).getFullYear().toString() === yearFilter;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [requests, yearFilter]);

  const counts = useMemo(() => {
    return {
      pending: actionableRequests.filter((r) => r.status === 'Pending').length,
      inReview: actionableRequests.filter((r) => r.status === 'En revisión').length,
      modification: actionableRequests.filter((r) => r.status === 'Modificación').length,
    };
  }, [actionableRequests]);

  const totalCount = actionableRequests.length;
  const allPendingHref =
    yearFilter && yearFilter !== 'all'
      ? `/requests?year=${encodeURIComponent(yearFilter)}&status=Pending`
      : '/requests?status=Pending';

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative h-9 w-9"
          aria-label="Bandeja de pendientes"
        >
          <Bell className="h-4 w-4" />
          {totalCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-600 px-1 text-[10px] font-bold text-white tabular-nums">
              {totalCount > 99 ? '99+' : totalCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" collisionPadding={12} className="w-[min(28rem,calc(100vw-1.5rem))] p-0">
        <div className="border-b px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-semibold text-sm">Bandeja de Atención</h4>
            <Badge variant="outline" className="text-xs tabular-nums shrink-0">
              {totalCount} {totalCount === 1 ? 'pendiente' : 'pendientes'}
            </Badge>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-2.5 text-center">
            <div className="rounded-md bg-muted/50 px-2 py-1.5 min-w-0">
              <div className="text-sm font-bold tabular-nums">{counts.pending}</div>
              <div className="text-[11px] text-muted-foreground leading-tight">Pendientes</div>
            </div>
            <div className="rounded-md bg-amber-50 dark:bg-amber-950/40 px-2 py-1.5 min-w-0">
              <div className="text-sm font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                {counts.inReview}
              </div>
              <div className="text-[11px] text-amber-700/80 dark:text-amber-300/80 leading-tight">
                En revisión
              </div>
            </div>
            <div className="rounded-md bg-orange-50 dark:bg-orange-950/40 px-2 py-1.5 min-w-0">
              <div className="text-sm font-bold text-orange-700 dark:text-orange-300 tabular-nums">
                {counts.modification}
              </div>
              <div className="text-[11px] text-orange-700/80 dark:text-orange-300/80 leading-tight">
                Modificación
              </div>
            </div>
          </div>
        </div>

        {actionableRequests.length > 0 ? (
          <div className="max-h-[min(22rem,55vh)] overflow-y-auto overscroll-contain">
            <div className="divide-y">
              {actionableRequests.map((req) => {
                const title = req.offSchedule ? req.projectName : req.proyecto;
                return (
                  <Link
                    key={req.id}
                    href={`/requests/${req.id}`}
                    onClick={() => setOpen(false)}
                    className="flex flex-col gap-1 px-4 py-2.5 hover:bg-muted/50 transition-colors min-w-0"
                  >
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <span className="font-mono text-xs font-semibold text-primary shrink-0">
                        {req.id}
                      </span>
                      <span className="text-xs font-medium tabular-nums shrink-0">
                        {formatDOP(req.amount)}
                      </span>
                    </div>
                    <p className="text-xs font-medium leading-snug break-words">
                      {title || 'Sin título'}
                    </p>
                    <div className="flex items-start justify-between gap-2 text-[11px] text-muted-foreground min-w-0">
                      <span className="leading-snug break-words min-w-0">{req.area}</span>
                      <span className="shrink-0 font-medium">
                        {req.status === 'Pending' ? 'Pendiente' : req.status}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center text-muted-foreground gap-1.5">
            <CheckCircle2 className="h-6 w-6 text-emerald-600/70" />
            <p className="text-sm font-medium text-foreground">Todo al día</p>
            <p className="text-xs">No hay solicitudes pendientes de revisión en este período.</p>
          </div>
        )}

        <div className="border-t p-2">
          <Button asChild variant="ghost" size="sm" className="w-full justify-between" onClick={() => setOpen(false)}>
            <Link href={allPendingHref}>
              <span>Ver todas en el Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
