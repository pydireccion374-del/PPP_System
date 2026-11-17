'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Legend, Tooltip } from 'recharts';
import { BarChart3 } from 'lucide-react';
import {
  ChartContainer,
  ChartTooltipContent,
  ChartLegendContent,
  ChartConfig,
} from '@/components/ui/chart';
import type { HistoricalData } from '@/lib/types';

function formatAxisCurrency(value: number): string {
  if (value === 0) return 'RD$0';
  if (Math.abs(value) >= 1_000_000) {
    return `RD$${(value / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `RD$${Math.round(value / 1_000)}k`;
  }
  return `RD$${value}`;
}

function formatFullCurrency(value: number): string {
  return new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function HistoricalChart({ data }: { data: HistoricalData[] }) {
  const chartConfig = {
    requested: {
      label: 'Solicitado',
    },
    approved: {
      label: 'Aprobado',
    },
  } satisfies ChartConfig;

  if (!data || data.length === 0) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
        <div className="rounded-full bg-muted p-3">
          <BarChart3 className="h-6 w-6 text-muted-foreground/70" />
        </div>
        <p className="text-sm font-medium text-foreground/80">Sin datos históricos</p>
        <p className="text-xs max-w-[240px]">
          No existen solicitudes registradas para el período o área seleccionados.
        </p>
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
      <BarChart accessibilityLayer data={data} margin={{ top: 20, left: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value) => value}
        />
        <YAxis
          width={72}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => formatAxisCurrency(Number(value))}
        />
        <Tooltip
          cursor={false}
          content={
            <ChartTooltipContent
              indicator="dot"
              formatter={(value, name) => [
                formatFullCurrency(Number(value)),
                name === 'requested' ? 'Solicitado' : 'Aprobado',
              ]}
            />
          }
        />
        <Legend content={<ChartLegendContent />} />
        <Bar dataKey="requested" fill="hsl(var(--color-pending))" radius={4} />
        <Bar dataKey="approved" fill="hsl(var(--color-approved))" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}
