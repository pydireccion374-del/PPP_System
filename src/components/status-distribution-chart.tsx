'use client';

import { Pie, PieChart, Label } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartConfig,
} from '@/components/ui/chart';

interface StatusDistributionChartProps {
  data: {
    name: string;
    value: number;
    fill: string;
  }[];
}

const chartConfig = {
  Aprobadas: {
    label: 'Aprobadas',
    color: 'hsl(var(--color-approved))',
  },
  Pendientes: {
    label: 'Pendientes',
    color: 'hsl(var(--color-pending))',
  },
  'En revisión': {
    label: 'En revisión',
    color: 'hsl(var(--color-in-review))',
  },
  Rechazadas: {
    label: 'Rechazadas',
    color: 'hsl(var(--color-rejected))',
  },
  Modificación: {
    label: 'Modificación',
    color: 'hsl(var(--color-modification))',
  },
} satisfies ChartConfig;

function formatCompactCurrency(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `RD$${(value / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `RD$${Math.round(value / 1_000)}k`;
  }
  return `RD$${value}`;
}

export function StatusDistributionChart({ data }: StatusDistributionChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-DO', {
      style: 'currency',
      currency: 'DOP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (!data || data.length === 0) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
        <div className="rounded-full bg-muted p-3">
          <PieChartIcon className="h-6 w-6 text-muted-foreground/70" />
        </div>
        <p className="text-sm font-medium text-foreground/80">Sin distribución disponible</p>
        <p className="text-xs max-w-[240px]">
          No hay solicitudes activas para graficar bajo los filtros seleccionados.
        </p>
      </div>
    );
  }

  const totalAmount = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <ChartContainer config={chartConfig} className="w-full h-full">
      <PieChart>
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              hideLabel
              formatter={(value, name) => [`${formatCurrency(Number(value))}`, name]}
            />
          }
        />
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={96}
          innerRadius={60}
          strokeWidth={2}
          labelLine={false}
        >
          <Label
            content={({ viewBox }) => {
              if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                return (
                  <text
                    x={viewBox.cx}
                    y={viewBox.cy}
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    <tspan
                      x={viewBox.cx}
                      y={(viewBox.cy || 0) - 6}
                      className="fill-foreground text-base font-bold tabular-nums"
                    >
                      {formatCompactCurrency(totalAmount)}
                    </tspan>
                    <tspan
                      x={viewBox.cx}
                      y={(viewBox.cy || 0) + 12}
                      className="fill-muted-foreground text-[11px]"
                    >
                      Total
                    </tspan>
                  </text>
                );
              }
              return null;
            }}
          />
        </Pie>
        <ChartLegend
          content={<ChartLegendContent nameKey="name" />}
          className="flex-wrap gap-x-4 gap-y-2"
        />
      </PieChart>
    </ChartContainer>
  );
}
