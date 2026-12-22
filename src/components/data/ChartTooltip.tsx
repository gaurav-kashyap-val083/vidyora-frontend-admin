import type { TooltipProps } from 'recharts';

export function ChartTooltip({
  active,
  payload,
  label,
  formatter,
}: TooltipProps<number, string> & { formatter?: (value: number) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-pop">
      {label !== undefined ? <p className="mb-1 font-semibold text-fg">{String(label)}</p> : null}
      <ul className="space-y-0.5">
        {payload.map((item) => (
          <li
            key={String(item.dataKey)}
            className="flex items-center justify-between gap-4 text-fg-muted"
          >
            <span>{item.name}</span>
            <span className="font-semibold tabular-nums text-fg">
              {formatter && typeof item.value === 'number' ? formatter(item.value) : item.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
