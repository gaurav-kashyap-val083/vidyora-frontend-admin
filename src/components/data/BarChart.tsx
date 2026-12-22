import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { ChartDataTable } from './ChartDataTable';
import { ChartLegend } from './ChartLegend';
import { ChartTooltip } from './ChartTooltip';
import { AXIS_TICK, GRID_CLASS, seriesColor, summarizeSeries } from './chartTheme';
import type { CartesianChartProps } from './LineChart';

export function BarChart({
  ariaLabel,
  data,
  xKey,
  series,
  valueFormatter,
  heightClassName = 'h-64',
  stacked,
}: CartesianChartProps & { stacked?: boolean }) {
  return (
    <figure>
      <div
        role="img"
        aria-label={summarizeSeries(ariaLabel, data, xKey, series)}
        className={heightClassName}
      >
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} className={GRID_CLASS} />
            <XAxis dataKey={xKey} tick={AXIS_TICK} tickLine={false} axisLine={false} />
            <YAxis
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={valueFormatter}
            />
            <Tooltip cursor={false} content={<ChartTooltip formatter={valueFormatter} />} />
            {series.map((s, index) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.label}
                stackId={stacked ? 'stack' : undefined}
                radius={[4, 4, 0, 0]}
                fill={seriesColor(index)}
                isAnimationActive={false}
              />
            ))}
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
      <ChartLegend series={series} />
      <ChartDataTable caption={ariaLabel} data={data} xKey={xKey} series={series} />
    </figure>
  );
}
