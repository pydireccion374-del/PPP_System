
'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Legend, Tooltip } from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartConfig
} from '@/components/ui/chart';

import type { HistoricalData } from '@/lib/types';

export function HistoricalChart({ data }: { data: HistoricalData[] }) {
    const chartConfig = {
        requested: {
          label: 'Solicitado',
          color: 'hsl(var(--color-pending))',
        },
        approved: {
          label: 'Aprobado',
          color: 'hsl(var(--color-approved))'
        },
      } satisfies ChartConfig;

  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
      <BarChart accessibilityLayer data={data} margin={{ top: 20 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value) => value.slice(0, 3)}
        />
        <YAxis tickFormatter={(value) => `$${Number(value) / 1000}k`} />
        <Tooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
        <Legend verticalAlign="top" content={<ChartLegendContent />} wrapperStyle={{paddingTop: '1rem'}}/>
        <Bar dataKey="requested" fill="var(--color-pending)" radius={4} />
        <Bar dataKey="approved" fill="var(--color-approved)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}
