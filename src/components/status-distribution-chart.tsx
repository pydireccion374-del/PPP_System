
'use client';

import { Pie, PieChart } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartConfig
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
    Archivadas: {
        label: 'Archivadas',
        color: 'hsl(var(--color-archived))',
    }
} satisfies ChartConfig;

export function StatusDistributionChart({ data }: StatusDistributionChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-DO', { 
        style: 'currency', 
        currency: 'DOP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(value);
  }

  return (
    <ChartContainer config={chartConfig} className="w-full h-full">
        <PieChart>
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent 
                hideLabel 
                formatter={(value, name) => [`${formatCurrency(Number(value))}`, name]}
            />}
          />
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            innerRadius={60}
            labelLine={false}
            label={({
              cy,
              cx,
              midAngle,
              innerRadius,
              outerRadius,
              percent,
            }) => {
              const RADIAN = Math.PI / 180
              const radius = innerRadius + (outerRadius - innerRadius) * 0.5
              const x = (cx || 0) + radius * Math.cos(-midAngle * RADIAN)
              const y = (cy || 0) + radius * Math.sin(-midAngle * RADIAN)

              return (
                <text
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="white"
                  className="text-sm font-bold"
                >
                  {`${(percent * 100).toFixed(0)}%`}
                </text>
              )
            }}
          />
           <ChartLegend
            content={<ChartLegendContent nameKey="name" />}
            className="flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
          />
        </PieChart>
    </ChartContainer>
  );
}
