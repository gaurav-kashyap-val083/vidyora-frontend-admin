import { ChevronLeft, ChevronRight } from 'lucide-react';

import type { PageMeta } from '@/lib/api/endpoints/adminPanel';
import { cn } from '@/lib/utils/cn';

function buildPageRange(current: number, totalPages: number): number[] {
  const start = Math.max(1, current - 2);
  const end = Math.min(totalPages, current + 2);
  const pages: number[] = [];
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  return pages;
}

export function PaginationBar({
  meta,
  onPageChange,
  alwaysShow = false,
}: {
  meta: PageMeta | undefined;
  onPageChange: (page: number) => void;
  alwaysShow?: boolean;
}) {
  if (!meta) return null;
  if (!alwaysShow && meta.total_pages <= 1 && meta.total === 0) {
    return null;
  }

  const totalPages = Math.max(1, meta.total_pages);
  const from = meta.total === 0 ? 0 : (meta.page - 1) * meta.page_size + 1;
  const to = Math.min(meta.total, meta.page * meta.page_size);
  const pages = buildPageRange(meta.page, totalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-fg-muted">
      <p>
        {meta.total > 0
          ? `Showing ${from}–${to} of ${meta.total.toLocaleString('en-IN')}`
          : 'Showing 0 results'}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Previous page"
          disabled={meta.page <= 1}
          onClick={() => onPageChange(meta.page - 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-fg-muted transition hover:bg-surface-2 hover:text-fg disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        </button>

        {pages.map((p) => {
          const active = p === meta.page;
          return (
            <button
              key={p}
              type="button"
              aria-label={`Page ${p}`}
              aria-current={active ? 'page' : undefined}
              onClick={() => onPageChange(p)}
              className={cn(
                'inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold transition',
                active
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-fg-muted hover:bg-surface-2 hover:text-fg',
              )}
            >
              {p}
            </button>
          );
        })}

        <button
          type="button"
          aria-label="Next page"
          disabled={meta.page >= totalPages}
          onClick={() => onPageChange(meta.page + 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-fg-muted transition hover:bg-surface-2 hover:text-fg disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
