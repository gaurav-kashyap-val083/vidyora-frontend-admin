import { formatDistanceToNow } from 'date-fns';
import { Circle, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export interface TimelineItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** ISO string or Date. */
  at: string | Date;
  actor?: string;
  icon?: LucideIcon;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
}

const toneClass = {
  neutral: 'bg-surface-2 text-fg-muted',
  success: 'bg-success-50 text-success-700 dark:bg-success-700/20 dark:text-success-100',
  warning: 'bg-warning-50 text-warning-700 dark:bg-warning-700/20 dark:text-warning-100',
  danger: 'bg-danger-50 text-danger-700 dark:bg-danger-700/20 dark:text-danger-100',
  info: 'bg-info-50 text-info-700 dark:bg-info-700/20 dark:text-info-100',
} as const;

export function Timeline({
  items,
  label,
  className,
}: {
  items: TimelineItem[];
  /** Accessible name, e.g. "Recent admin actions". */
  label: string;
  className?: string;
}) {
  return (
    <ol aria-label={label} className={cn('space-y-0', className)}>
      {items.map((item, index) => {
        const Icon = item.icon ?? Circle;
        const date = typeof item.at === 'string' ? new Date(item.at) : item.at;
        const last = index === items.length - 1;
        return (
          <li key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
            {!last ? (
              <span
                aria-hidden="true"
                className="absolute left-3 top-6 h-full w-px -translate-x-1/2 bg-line"
              />
            ) : null}
            <span
              className={cn(
                'relative z-0 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                toneClass[item.tone ?? 'neutral'],
              )}
            >
              <Icon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-fg">{item.title}</p>
              {item.description ? (
                <p className="mt-0.5 text-xs text-fg-muted">{item.description}</p>
              ) : null}
              <p className="mt-0.5 text-xs text-fg-muted">
                {item.actor ? `${item.actor} · ` : ''}
                <time dateTime={date.toISOString()} title={date.toLocaleString()}>
                  {formatDistanceToNow(date, { addSuffix: true })}
                </time>
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
