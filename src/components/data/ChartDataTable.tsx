import type { ChartDatum, ChartSeries } from './chartTheme';

/** Screen-reader fallback for every chart: the same numbers in a real table. */
export function ChartDataTable({
  caption,
  data,
  xKey,
  xLabel = 'Period',
  series,
}: {
  caption: string;
  data: ChartDatum[];
  xKey: string;
  xLabel?: string;
  series: ChartSeries[];
}) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{xLabel}</th>
          {series.map((s) => (
            <th key={s.key} scope="col">
              {s.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, index) => (
          <tr key={index}>
            <th scope="row">{String(row[xKey])}</th>
            {series.map((s) => (
              <td key={s.key}>{String(row[s.key] ?? '')}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
