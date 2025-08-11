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
    approved: {
      label: 'Aprobadas',
      color: 'hsl(var(--chart-2))',
    },
    pending: {
      label: 'Pendientes',
      color: 'hsl(var(--chart-3))',
    },
    rejected: {
      label: 'Rechazadas',
      color: 'hsl(var(--chart-4))',
    },
} satisfies ChartConfig;

export function StatusDistributionChart({ data }: StatusDistributionChartProps) {
  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
        <PieChart>
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={80}
            labelLine={false}
            label={({
              cy,
              midAngle,
              innerRadius,
              outerRadius,
              percent,
            }) => {
              const RADIAN = Math.PI / 180
              const radius = 25 + innerRadius + (outerRadius - innerRadius)
              const x = (cy || 0) + radius * Math.cos(-midAngle * RADIAN)
              const y = (cy || 0) + radius * Math.sin(-midAngle * RADIAN)

              return (
                <text
                  x={x}
                  y={y}
                  textAnchor={x > (cy || 0) ? "start" : "end"}
                  dominantBaseline="central"
                  className="fill-foreground text-xs"
                >
                  {`${(percent * 100).toFixed(0)}%`}
                </text>
              )
            }}
          />
           <ChartLegend
            content={<ChartLegendContent nameKey="name" />}
            className="-translate-y-[2rem] flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
          />
        </PieChart>
    </ChartContainer>
  );
}
