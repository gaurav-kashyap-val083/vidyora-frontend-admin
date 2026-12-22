// Series colours are the --chart-1..5 theme variables (brand-600, ember-500, brand-300, info-500,
// ink-400), which switch with light/dark mode in globals.css.
const SERIES_COUNT = 5;

export function seriesColor(index: number): string {
  return `rgb(var(--chart-${(index % SERIES_COUNT) + 1}))`;
}

export const AXIS_TICK = { className: 'fill-fg-muted text-xs' } as const;
export const GRID_CLASS = 'stroke-line';

export interface ChartSeries {
  key: string;
  label: string;
}

export type ChartDatum = Record<string, string | number>;

export function summarizeSeries(
  title: string,
  data: ChartDatum[],
  xKey: string,
  series: ChartSeries[],
): string {
  if (data.length === 0) return `${title}. No data.`;
  const parts = series.map((s) => {
    const values = data.map((d) => Number(d[s.key])).filter((n) => Number.isFinite(n));
    if (values.length === 0) return `${s.label}: no data`;
    return `${s.label}: min ${Math.min(...values)}, max ${Math.max(...values)}`;
  });
  return `${title}. ${data.length} points from ${String(data[0][xKey])} to ${String(
    data[data.length - 1][xKey],
  )}. ${parts.join('; ')}.`;
}
