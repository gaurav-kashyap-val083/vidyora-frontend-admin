import {
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { ChartDataTable } from './ChartDataTable';
import { ChartLegend } from './ChartLegend';
import { ChartTooltip } from './ChartTooltip';
import {
  AXIS_TICK,
  GRID_CLASS,
  seriesColor,
  summarizeSeries,
  type ChartDatum,
  type ChartSeries,
} from './chartTheme';

export interface CartesianChartProps {
  /** Names the chart for assistive tech, e.g. "Sign-ups per day". */
  ariaLabel: string;
  data: ChartDatum[];
  xKey: string;
  series: ChartSeries[];
  valueFormatter?: (value: number) => string;
  /** Tailwind height class; defaults to h-64. */
  heightClassName?: string;
}

export function LineChart({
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
          <RechartsLineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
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
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                strokeWidth={2}
                dot={false}
                stroke={seriesColor(index)}
                isAnimationActive={false}
              />
            ))}
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
      <ChartLegend series={series} />
      <ChartDataTable caption={ariaLabel} data={data} xKey={xKey} series={series} />
    </figure>
  );
}
