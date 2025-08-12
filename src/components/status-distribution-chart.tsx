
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
          />
           <ChartLegend
            content={<ChartLegendContent nameKey="name" />}
            className="flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
          />
        </PieChart>
    </ChartContainer>
  );
}
