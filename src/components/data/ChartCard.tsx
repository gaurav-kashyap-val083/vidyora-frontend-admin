import type { ReactNode } from 'react';

import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils/cn';

export interface ChartCardProps {
  title: string;
  description?: string;
  /** Top-right slot: DateRangePicker, export button, etc. */
  actions?: ReactNode;
  loading?: boolean;
  error?: { onRetry?: () => void; requestId?: string } | null;
  empty?: boolean;
  emptyText?: string;
  children: ReactNode;
  className?: string;
}

export function ChartCard({
  title,
  description,
  actions,
  loading,
  error,
  empty,
  emptyText = 'No data for this period yet.',
  children,
  className,
}: ChartCardProps) {
  return (
    <section
      aria-label={title}
      className={cn('rounded-xl border border-line bg-surface p-4 shadow-sm', className)}
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-fg">{title}</h2>
          {description ? <p className="text-xs text-fg-muted">{description}</p> : null}
        </div>
        {actions}
      </header>
      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : error ? (
        <ErrorState
          title="Couldn't load this chart"
          onRetry={error.onRetry}
          requestId={error.requestId}
          className="border-0 py-8"
        />
      ) : empty ? (
        <EmptyState headingLevel="h3" title={emptyText} className="py-10" />
      ) : (
        children
      )}
    </section>
  );
}
