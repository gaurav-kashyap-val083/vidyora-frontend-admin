import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { ChartDataTable } from './ChartDataTable';
import { ChartTooltip } from './ChartTooltip';
import { seriesColor } from './chartTheme';

export interface DonutDatum {
  name: string;
  value: number;
}

export interface DonutChartProps {
  ariaLabel: string;
  data: DonutDatum[];
  valueFormatter?: (value: number) => string;
  centerLabel?: string;
  heightClassName?: string;
}

export function DonutChart({
  ariaLabel,
  data,
  valueFormatter,
  centerLabel,
  heightClassName = 'h-56',
}: DonutChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const summary = `${ariaLabel}. ${data
    .map((item) => `${item.name}: ${item.value}`)
    .join('; ')}. Total ${total}.`;
  const tableData = data.map((item) => ({ name: item.name, value: item.value }));

  return (
    <figure>
      <div role="img" aria-label={summary} className={`relative ${heightClassName}`}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<ChartTooltip formatter={valueFormatter} />} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="60%"
              outerRadius="85%"
              paddingAngle={2}
              isAnimationActive={false}
              stroke="none"
            >
              {data.map((item, index) => (
                <Cell key={item.name} fill={seriesColor(index)} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {centerLabel ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
          >
            <span className="text-2xl font-semibold tabular-nums text-fg">
              {valueFormatter ? valueFormatter(total) : total}
            </span>
            <span className="text-xs text-fg-muted">{centerLabel}</span>
          </div>
        ) : null}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-muted">
        {data.map((item, index) => (
          <li key={item.name} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: seriesColor(index) }}
            />
            {item.name}
          </li>
        ))}
      </ul>
      <ChartDataTable
        caption={ariaLabel}
        data={tableData}
        xKey="name"
        xLabel="Segment"
        series={[{ key: 'value', label: 'Value' }]}
      />
    </figure>
  );
}
