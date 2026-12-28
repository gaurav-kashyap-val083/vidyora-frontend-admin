import {
  createContext,
  forwardRef,
  useContext,
  type HTMLAttributes,
  type ReactNode,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from 'react';

import { cn } from '@/lib/utils/cn';

const TableDensityContext = createContext(false);

export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  dense?: boolean;
}

export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(
  { className, dense = false, ...props },
  ref,
) {
  return (
    <TableDensityContext.Provider value={dense}>
      <div className="relative w-full overflow-x-auto rounded-xl border border-line bg-surface shadow-xs">
        <table
          ref={ref}
          className={cn('w-full min-w-[640px] border-collapse text-left text-sm', className)}
          {...props}
        />
      </div>
    </TableDensityContext.Provider>
  );
});

export const TableHeader = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableHeader({ className, ...props }, ref) {
  return (
    <thead ref={ref} className={cn('border-b border-line bg-surface-2/60', className)} {...props} />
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
          'border-b border-line/80 transition-colors hover:bg-surface-2/50 data-[state=selected]:bg-primary-soft/45',
          className,
        )}
        {...props}
      />
    );
  },
);

export const TableHead = forwardRef<HTMLTableCellElement, ThHTMLAttributes<HTMLTableCellElement>>(
  function TableHead({ className, ...props }, ref) {
    const dense = useContext(TableDensityContext);
    return (
      <th
        ref={ref}
        scope="col"
        className={cn(
          'whitespace-nowrap px-4 align-middle text-[11px] font-semibold uppercase tracking-wider text-fg-muted',
          dense ? 'h-8 py-1.5' : 'h-10 py-2.5',
          className,
        )}
        {...props}
      />
    );
  },
);

export const TableCell = forwardRef<HTMLTableCellElement, TdHTMLAttributes<HTMLTableCellElement>>(
  function TableCell({ className, ...props }, ref) {
    const dense = useContext(TableDensityContext);
    return (
      <td
        ref={ref}
        className={cn('px-4 align-middle text-sm text-fg', dense ? 'py-1.5' : 'py-3', className)}
        {...props}
      />
    );
  },
);

export function TableEmpty({
  colSpan,
  icon,
  title = 'No results',
  description,
  action,
  className,
}: {
  colSpan: number;
  icon?: ReactNode;
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={colSpan} className={cn('px-4 py-12 text-center', className)}>
        <div className="mx-auto flex max-w-md flex-col items-center">
          {icon ? <div className="mb-2.5 text-fg-muted">{icon}</div> : null}
          <p className="text-sm font-semibold text-fg">{title}</p>
          {description ? <p className="mt-1 text-xs text-fg-muted">{description}</p> : null}
          {action ? <div className="mt-4">{action}</div> : null}
        </div>
      </TableCell>
    </TableRow>
  );
}
