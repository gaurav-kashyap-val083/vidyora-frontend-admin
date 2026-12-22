import type { ReactNode } from 'react';

import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { describeApiError } from '@/features/finance/apiError';
import { formatDateTime } from '@/features/finance/formatDate';
import {
  useAdminReport,
  type ReportKey,
  type ReportOut,
  type ReportRange,
} from '@/lib/api/endpoints/reports';

import { ReportExportButton } from './ReportExportButton';

/** Loading / error / empty / success frame shared by every report, with the CSV export action. */
export function ReportSection({
  report,
  range,
  note,
  children,
}: {
  report: ReportKey;
  range: ReportRange;
  /** Short caveat shown above the data, e.g. "Snapshot as of now". */
  note?: string;
  children: (data: ReportOut) => ReactNode;
}) {
  const query = useAdminReport(report, range);
  const failure = query.isError ? describeApiError(query.error) : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-fg-muted">
          {note}
          {note && query.data ? ' · ' : ''}
          {query.data ? `Updated ${formatDateTime(query.data.generated_at)}` : ''}
        </p>
        <ReportExportButton report={report} range={range} />
      </div>
      {query.isLoading ? (
        <div aria-busy="true" className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : failure ? (
        <ErrorState
          title="Couldn’t load this report"
          description={failure.message}
          requestId={failure.requestId}
          onRetry={() => void query.refetch()}
        />
      ) : query.data && query.data.rows.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface">
          <EmptyState
            headingLevel="h3"
            title="No data for this period"
            description="Try a wider date range."
          />
        </div>
      ) : query.data ? (
        children(query.data)
      ) : null}
    </div>
  );
}
