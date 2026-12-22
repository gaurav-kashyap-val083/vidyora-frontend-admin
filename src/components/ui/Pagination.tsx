import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/utils/cn';
import { getPageTokens } from '@/lib/utils/pagination';

import { Button } from './Button';

export interface PaginationProps {
  /** 1-based current page. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  total?: number;
  pageSize?: number;
  className?: string;
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  total,
  pageSize,
  className,
}: PaginationProps) {
  const formatter = new Intl.NumberFormat('en-IN');
  const summary =
    total !== undefined && pageSize !== undefined && total > 0
      ? `Showing ${formatter.format((page - 1) * pageSize + 1)}-${formatter.format(
          Math.min(page * pageSize, total),
        )} of ${formatter.format(total)}`
      : null;

  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3', className)}>
      <p className="text-xs text-fg-muted" aria-live="polite">
        {summary}
      </p>
      <nav aria-label="Pagination">
        <ul className="flex items-center gap-1">
          <li>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </li>
          {getPageTokens(page, pageCount).map((token) =>
            typeof token === 'number' ? (
              <li key={token}>
                <Button
                  variant={token === page ? 'primary' : 'ghost'}
                  size="sm"
                  aria-label={`Page ${token}`}
                  aria-current={token === page ? 'page' : undefined}
                  onClick={() => onPageChange(token)}
                  className="tabular-nums"
                >
                  {token}
                </Button>
              </li>
            ) : (
              <li key={token} aria-hidden="true" className="px-1 text-fg-muted">
                …
              </li>
            ),
          )}
          <li>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Next page"
              disabled={page >= pageCount}
              onClick={() => onPageChange(page + 1)}
            >
              <ChevronRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
