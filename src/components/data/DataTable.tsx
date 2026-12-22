import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown, Columns3, Rows3 } from 'lucide-react';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils/cn';

export type TableDensity = 'dense' | 'comfortable';

export interface DataTablePagination {
  /** 1-based. */
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export interface DataTableProps<TData> {
  /** Accessible table name, also rendered as the visually hidden caption. */
  caption: string;
  data: TData[];
  // TanStack column defs are invariant in TValue; `any` is the library's documented escape hatch.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: ColumnDef<TData, any>[];
  getRowId?: (row: TData, index: number) => string;
  isLoading?: boolean;
  /** Skeleton row count while loading. */
  loadingRows?: number;
  error?: { title?: string; description?: string; onRetry?: () => void; requestId?: string } | null;
  emptyState?: ReactNode;
  /** Server-side pagination: the table renders the Pagination footer. */
  pagination?: DataTablePagination;
  /** Server-side sorting (controlled). Provide both to enable sortable headers. */
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  /** Row selection (controlled). Provide both to show a checkbox column. */
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  /** Called when a row is activated with Enter or click. */
  onRowActivate?: (row: TData) => void;
  density?: TableDensity;
  onDensityChange?: (density: TableDensity) => void;
  enableColumnVisibility?: boolean;
  /** Left slot above the table, typically a SearchInput + FilterBar. */
  toolbar?: ReactNode;
  className?: string;
  /** Scroll container height; the header sticks inside it. */
  scrollClassName?: string;
}

const ROW_HEIGHT: Record<TableDensity, string> = {
  dense: 'h-11',
  comfortable: 'h-14',
};

export function DataTable<TData>({
  caption,
  data,
  columns,
  getRowId,
  isLoading,
  loadingRows = 8,
  error,
  emptyState,
  pagination,
  sorting,
  onSortingChange,
  rowSelection,
  onRowSelectionChange,
  onRowActivate,
  density: densityProp,
  onDensityChange,
  enableColumnVisibility = true,
  toolbar,
  className,
  scrollClassName = 'max-h-screen',
}: DataTableProps<TData>) {
  const [localDensity, setLocalDensity] = useState<TableDensity>('dense');
  const density = densityProp ?? localDensity;
  const setDensity = (next: TableDensity) => {
    setLocalDensity(next);
    onDensityChange?.(next);
  };
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  const captionId = useId();

  const selectable = Boolean(rowSelection && onRowSelectionChange);
  const sortable = Boolean(sorting && onSortingChange);

  const table = useReactTable<TData>({
    data,
    columns,
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    enableRowSelection: selectable,
    enableSorting: sortable,
    state: {
      sorting: sorting ?? [],
      rowSelection: rowSelection ?? {},
      columnVisibility,
    },
    onSortingChange,
    onRowSelectionChange,
    onColumnVisibilityChange: setColumnVisibility,
  });

  const visibleColumnCount = table.getVisibleLeafColumns().length + (selectable ? 1 : 0);
  const rows = table.getRowModel().rows;
  const allSelected = table.getIsAllRowsSelected();
  const someSelected = table.getIsSomeRowsSelected();

  const moveFocus = (current: HTMLElement, delta: number) => {
    const all = Array.from(bodyRef.current?.querySelectorAll<HTMLElement>('tr[data-row]') ?? []);
    const next = all[all.indexOf(current) + delta];
    if (next) {
      all.forEach((el) => el.setAttribute('tabindex', '-1'));
      next.setAttribute('tabindex', '0');
      next.focus();
    }
  };

  const onRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, row: (typeof rows)[number]) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveFocus(event.currentTarget, 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveFocus(event.currentTarget, -1);
    } else if (event.key === 'Enter' && onRowActivate) {
      event.preventDefault();
      onRowActivate(row.original);
    } else if (event.key === ' ' && selectable) {
      event.preventDefault();
      row.toggleSelected();
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1">{toolbar}</div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            aria-pressed={density === 'dense'}
            onClick={() => setDensity(density === 'dense' ? 'comfortable' : 'dense')}
          >
            <Rows3 aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            {density === 'dense' ? 'Dense' : 'Comfortable'}
          </Button>
          {enableColumnVisibility ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="sm">
                  <Columns3 aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                  Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  Show columns
                </DropdownMenuLabel>
                {table
                  .getAllLeafColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      checked={column.getIsVisible()}
                      onCheckedChange={(checked) => column.toggleVisibility(Boolean(checked))}
                      onSelect={(event) => event.preventDefault()}
                    >
                      {typeof column.columnDef.header === 'string'
                        ? column.columnDef.header
                        : column.id}
                    </DropdownMenuCheckboxItem>
                  ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>

      {error ? (
        <ErrorState
          title={error.title ?? "Couldn't load this list"}
          description={error.description}
          onRetry={error.onRetry}
          requestId={error.requestId}
        />
      ) : (
        <div
          className={cn('overflow-auto rounded-xl border border-line bg-surface', scrollClassName)}
        >
          <table
            aria-labelledby={captionId}
            aria-busy={isLoading || undefined}
            aria-rowcount={pagination ? pagination.total : undefined}
            className="w-full border-collapse text-left text-sm"
          >
            <caption id={captionId} className="sr-only">
              {caption}
            </caption>
            <thead className="sticky top-0 z-header bg-surface-2">
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id} className="border-b border-line">
                  {selectable ? (
                    <th scope="col" className="w-10 px-3">
                      <input
                        type="checkbox"
                        aria-label="Select all rows on this page"
                        checked={allSelected}
                        ref={(node) => {
                          if (node) node.indeterminate = !allSelected && someSelected;
                        }}
                        onChange={table.getToggleAllRowsSelectedHandler()}
                        className="h-4 w-4 cursor-pointer rounded-md border-line bg-surface text-primary focus:ring-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      />
                    </th>
                  ) : null}
                  {group.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    const sorted = header.column.getIsSorted();
                    return (
                      <th
                        key={header.id}
                        scope="col"
                        colSpan={header.colSpan}
                        aria-sort={
                          canSort
                            ? sorted === 'asc'
                              ? 'ascending'
                              : sorted === 'desc'
                                ? 'descending'
                                : 'none'
                            : undefined
                        }
                        className="h-10 whitespace-nowrap px-3 text-xs font-semibold uppercase tracking-wider text-fg-muted"
                      >
                        {header.isPlaceholder ? null : canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1 rounded-md uppercase tracking-wider hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {sorted === 'asc' ? (
                              <ArrowUp
                                aria-hidden="true"
                                className="h-3.5 w-3.5"
                                strokeWidth={1.75}
                              />
                            ) : sorted === 'desc' ? (
                              <ArrowDown
                                aria-hidden="true"
                                className="h-3.5 w-3.5"
                                strokeWidth={1.75}
                              />
                            ) : (
                              <ArrowUpDown
                                aria-hidden="true"
                                className="h-3.5 w-3.5 opacity-50"
                                strokeWidth={1.75}
                              />
                            )}
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody ref={bodyRef}>
              {isLoading ? (
                Array.from({ length: loadingRows }, (_, index) => (
                  <tr key={index} className={cn('border-b border-line', ROW_HEIGHT[density])}>
                    {Array.from({ length: visibleColumnCount }, (_, cell) => (
                      <td key={cell} className="px-3">
                        <Skeleton className="h-4 w-full max-w-40" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={visibleColumnCount}>
                    {emptyState ?? (
                      <EmptyState
                        headingLevel="h3"
                        title="Nothing here yet"
                        description="No results match these filters. Try a broader search."
                      />
                    )}
                  </td>
                </tr>
              ) : (
                rows.map((row, index) => (
                  <tr
                    key={row.id}
                    data-row=""
                    tabIndex={index === 0 ? 0 : -1}
                    data-state={row.getIsSelected() ? 'selected' : undefined}
                    onKeyDown={(event) => onRowKeyDown(event, row)}
                    onClick={onRowActivate ? () => onRowActivate(row.original) : undefined}
                    className={cn(
                      'border-b border-line transition-colors duration-fast last:border-0 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-[state=selected]:bg-primary-soft',
                      ROW_HEIGHT[density],
                      onRowActivate && 'cursor-pointer',
                    )}
                  >
                    {selectable ? (
                      <td className="w-10 px-3">
                        <input
                          type="checkbox"
                          aria-label="Select row"
                          checked={row.getIsSelected()}
                          onClick={(event) => event.stopPropagation()}
                          onChange={row.getToggleSelectedHandler()}
                          className="h-4 w-4 cursor-pointer rounded-md border-line bg-surface text-primary focus:ring-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        />
                      </td>
                    ) : null}
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-3 align-middle text-sm text-fg">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {pagination && !error ? (
        <Pagination
          page={pagination.page}
          pageCount={Math.max(1, Math.ceil(pagination.total / pagination.pageSize))}
          total={pagination.total}
          pageSize={pagination.pageSize}
          onPageChange={pagination.onPageChange}
        />
      ) : null}
    </div>
  );
}
