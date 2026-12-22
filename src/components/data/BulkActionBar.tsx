import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';

export interface BulkActionBarProps {
  selectedCount: number;
  onClear: () => void;
  /** Action buttons; destructive ones must open a ConfirmDialog. */
  children: ReactNode;
  noun?: string;
  className?: string;
}

export function BulkActionBar({
  selectedCount,
  onClear,
  children,
  noun = 'selected',
  className,
}: BulkActionBarProps) {
  if (selectedCount <= 0) return null;
  return (
    <div
      role="region"
      aria-label="Bulk actions"
      className={cn(
        'sticky bottom-4 z-header mx-auto flex w-full max-w-3xl flex-wrap items-center gap-3 rounded-xl border border-line bg-surface px-4 py-2 shadow-card',
        className,
      )}
    >
      <p aria-live="polite" className="text-sm font-medium text-fg">
        {selectedCount} {noun}
      </p>
      <div className="flex flex-1 flex-wrap items-center gap-2">{children}</div>
      <Button variant="ghost" size="sm" onClick={onClear}>
        Clear selection
      </Button>
    </div>
  );
}
