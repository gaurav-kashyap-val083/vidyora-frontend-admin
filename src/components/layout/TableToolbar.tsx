import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Check, Columns3, Rows3 } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';

export interface ColumnToggle {
  key: string;
  label: string;
  visible: boolean;
}

export function TableToolbar({
  children,
  dense,
  onToggleDense,
  columns,
  onToggleColumn,
  className,
}: {
  children?: ReactNode;
  dense?: boolean;
  onToggleDense?: () => void;
  columns?: ColumnToggle[];
  onToggleColumn?: (key: string) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-end justify-between gap-3 rounded-xl border border-line bg-surface p-3 shadow-xs',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-end gap-3">{children}</div>
      {onToggleDense || (columns && onToggleColumn) ? (
        <div className="flex shrink-0 items-center gap-2">
          {onToggleDense ? (
            <Button
              variant="secondary"
              size="sm"
              aria-pressed={dense}
              onClick={onToggleDense}
              className={cn(dense && 'border-primary/40 bg-primary-soft text-primary')}
            >
              <Rows3 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Dense</span>
            </Button>
          ) : null}

          {columns && onToggleColumn ? (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <Button variant="secondary" size="sm">
                  <Columns3 aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Columns</span>
                </Button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={6}
                  className="z-50 min-w-[160px] rounded-xl border border-line bg-surface p-1.5 shadow-pop"
                >
                  {columns.map((col) => (
                    <DropdownMenu.CheckboxItem
                      key={col.key}
                      checked={col.visible}
                      onCheckedChange={() => onToggleColumn(col.key)}
                      className="flex cursor-pointer select-none items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg outline-none hover:bg-surface-2 focus:bg-surface-2"
                    >
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded border border-line bg-surface">
                        {col.visible ? <Check className="h-3 w-3 text-primary" /> : null}
                      </span>
                      <span>{col.label}</span>
                    </DropdownMenu.CheckboxItem>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
