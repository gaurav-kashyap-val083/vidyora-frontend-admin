import {
  Area,
  AreaChart as RechartsAreaChart,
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

export function AreaChart({
  ariaLabel,
  data,
  xKey,
  series,
  valueFormatter,
  heightClassName = 'h-64',
}: CartesianChartProps) {
  return (
    <figure>
      <div
        role="img"
        aria-label={summarizeSeries(ariaLabel, data, xKey, series)}
        className={heightClassName}
      >
        <ResponsiveContainer width="100%" height="100%">
          <RechartsAreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} className={GRID_CLASS} />
            <XAxis dataKey={xKey} tick={AXIS_TICK} tickLine={false} axisLine={false} />
            <YAxis
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={valueFormatter}
            />
            <Tooltip content={<ChartTooltip formatter={valueFormatter} />} />
            {series.map((s, index) => (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                strokeWidth={2}
                fillOpacity={0.15}
                stroke={seriesColor(index)}
                fill={seriesColor(index)}
                isAnimationActive={false}
              />
            ))}
          </RechartsAreaChart>
        </ResponsiveContainer>
      </div>
      <ChartLegend series={series} />
      <ChartDataTable caption={ariaLabel} data={data} xKey={xKey} series={series} />
    </figure>
  );
}
