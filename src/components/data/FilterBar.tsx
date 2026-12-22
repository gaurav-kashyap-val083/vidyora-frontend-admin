import { FilterX } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';

export interface FilterBarProps {
  /** Accessible name, e.g. "Filter users". */
  label: string;
  children: ReactNode;
  activeCount?: number;
  onReset?: () => void;
  className?: string;
}

export function FilterBar({
  label,
  children,
  activeCount = 0,
  onReset,
  className,
}: FilterBarProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('flex flex-wrap items-end gap-2', className)}
    >
      {children}
      {onReset && activeCount > 0 ? (
        <Button variant="ghost" size="sm" onClick={onReset}>
          <FilterX aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          Clear filters ({activeCount})
        </Button>
      ) : null}
    </div>
  );
}
