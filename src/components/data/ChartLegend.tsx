import { seriesColor, type ChartSeries } from './chartTheme';

export function ChartLegend({ series }: { series: ChartSeries[] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-muted">
      {series.map((s, index) => (
        <li key={s.key} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: seriesColor(index) }}
          />
          {s.label}
        </li>
      ))}
    </ul>
  );
}
