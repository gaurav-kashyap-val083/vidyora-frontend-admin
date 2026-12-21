import {
  forwardRef,
  type HTMLAttributes,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from 'react';

import { cn } from '@/lib/utils/cn';

export const Table = forwardRef<HTMLTableElement, HTMLAttributes<HTMLTableElement>>(function Table(
  { className, ...props },
  ref,
) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-line bg-surface">
      <table
        ref={ref}
        className={cn('w-full min-w-[640px] border-collapse text-left text-sm', className)}
        {...props}
      />
    </div>
  );
});

export const TableHeader = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableHeader({ className, ...props }, ref) {
  return (
    <thead ref={ref} className={cn('border-b border-line bg-surface-2/80', className)} {...props} />
  );
});

export const TableBody = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableBody({ className, ...props }, ref) {
  return <tbody ref={ref} className={cn('[&_tr:last-child]:border-0', className)} {...props} />;
});

export const TableRow = forwardRef<HTMLTableRowElement, HTMLAttributes<HTMLTableRowElement>>(
  function TableRow({ className, ...props }, ref) {
    return (
      <tr
        ref={ref}
        className={cn(
          'border-b border-line transition-colors hover:bg-surface-2/60 data-[state=selected]:bg-primary-soft/40',
          className,
        )}
        {...props}
      />
    );
  },
);

export const TableHead = forwardRef<HTMLTableCellElement, ThHTMLAttributes<HTMLTableCellElement>>(
  function TableHead({ className, ...props }, ref) {
    return (
      <th
        ref={ref}
        scope="col"
        className={cn(
          'h-10 whitespace-nowrap px-3 py-2 align-middle text-xs font-semibold uppercase tracking-wide text-fg-muted',
          className,
        )}
        {...props}
      />
    );
  },
);

export const TableCell = forwardRef<HTMLTableCellElement, TdHTMLAttributes<HTMLTableCellElement>>(
  function TableCell({ className, ...props }, ref) {
    return (
      <td
        ref={ref}
        className={cn('px-3 py-2 align-middle text-sm text-fg', className)}
        {...props}
      />
    );
  },
);

export function TableEmpty({
  colSpan,
  title = 'No results',
  description,
  className,
}: {
  colSpan: number;
  title?: string;
  description?: string;
  className?: string;
}) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={colSpan} className={cn('px-3 py-10 text-center', className)}>
        <p className="text-sm font-medium text-fg">{title}</p>
        {description ? <p className="mt-1 text-xs text-fg-muted">{description}</p> : null}
      </TableCell>
    </TableRow>
  );
}
