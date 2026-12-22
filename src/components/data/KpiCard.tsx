import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { ReactNode } from 'react';

import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils/cn';
import { deltaTone, type KpiDelta } from '@/lib/utils/kpi';

import { Sparkline } from './Sparkline';

export interface KpiCardProps {
  label: string;
  value: ReactNode;
  delta?: KpiDelta;
  sparkline?: number[];
  hint?: string;
  loading?: boolean;
  className?: string;
}

const toneClass = {
  good: 'text-success-700 dark:text-success-100',
  bad: 'text-danger-700 dark:text-danger-100',
  flat: 'text-fg-muted',
} as const;

export function KpiCard({
  label,
  value,
  delta,
  sparkline,
  hint,
  loading,
  className,
}: KpiCardProps) {
  if (loading) {
    return (
      <div
        aria-busy="true"
        className={cn('rounded-xl border border-line bg-surface p-4 shadow-sm', className)}
      >
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-3 h-8 w-32" />
        <Skeleton className="mt-3 h-4 w-20" />
      </div>
    );
  }

  const tone = delta ? deltaTone(delta) : null;
  const Arrow =
    !delta || delta.percent === 0 ? Minus : delta.percent > 0 ? ArrowUpRight : ArrowDownRight;
  const direction = !delta
    ? ''
    : delta.percent > 0
      ? 'up'
      : delta.percent < 0
        ? 'down'
        : 'unchanged';

  return (
    <div className={cn('rounded-xl border border-line bg-surface p-4 shadow-sm', className)}>
      <p className="text-xs font-medium text-fg-muted">{label}</p>
      <div className="mt-2 flex items-end justify-between gap-3">
        <p className="text-2xl font-semibold tabular-nums text-fg">{value}</p>
        {sparkline && sparkline.length > 1 ? <Sparkline values={sparkline} /> : null}
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs">
        {delta && tone ? (
          <span className={cn('inline-flex items-center gap-0.5 font-semibold', toneClass[tone])}>
            <Arrow aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span aria-hidden="true">{Math.abs(delta.percent).toFixed(1)}%</span>
            <span className="sr-only">
              {direction} {Math.abs(delta.percent).toFixed(1)} percent
              {delta.comparedTo ? ` ${delta.comparedTo}` : ''}
            </span>
          </span>
        ) : null}
        {hint ? <span className="text-fg-muted">{hint}</span> : null}
      </div>
    </div>
  );
}
