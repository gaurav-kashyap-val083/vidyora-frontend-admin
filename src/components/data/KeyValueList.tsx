import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export interface KeyValueItem {
  label: string;
  value: ReactNode;
  /** Render in JetBrains Mono (ids, gateway references, invoice numbers). */
  mono?: boolean;
}

export function KeyValueList({
  items,
  columns = 1,
  className,
}: {
  items: KeyValueItem[];
  columns?: 1 | 2;
  className?: string;
}) {
  return (
    <dl className={cn('grid gap-x-6 gap-y-3', columns === 2 && 'sm:grid-cols-2', className)}>
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="text-xs text-fg-muted">{item.label}</dt>
          <dd
            className={cn(
              'mt-0.5 break-words text-sm text-fg',
              item.mono && 'font-mono text-[13px]',
            )}
          >
            {item.value ?? '—'}
          </dd>
        </div>
      ))}
    </dl>
  );
}
