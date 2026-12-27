import { cn } from '@/lib/utils/cn';

export function StatCard({
  label,
  value,
  hint,
  className,
}: {
  label: string;
  value: string | number;
  hint?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-line bg-surface p-4 shadow-xs transition-colors',
        className,
      )}
    >
      <p className="text-xs font-medium text-fg-muted">{label}</p>
      <p className="mt-2 font-display text-2xl font-bold tracking-tight text-fg">
        {typeof value === 'number' ? value.toLocaleString('en-IN') : value}
      </p>
      {hint ? <p className="mt-1.5 text-xs text-fg-muted">{hint}</p> : null}
    </div>
  );
}
