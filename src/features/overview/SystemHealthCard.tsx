import { ApiErrorState } from '@/components/data/ApiErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatBytes, formatDateTime, formatNumber, titleCase } from '@/lib/admin/format';
import { useSystemHealth, type HealthOut } from '@/lib/api/endpoints/adminOverview';

type Probe = HealthOut['database'];

/** Maps probe state onto the shared status pill (colour plus icon plus text). */
function ProbePill({ status }: { status: Probe['status'] }) {
  const map = { ok: 'active', degraded: 'past_due', unavailable: 'failed' } as const;
  const label = { ok: 'Healthy', degraded: 'Degraded', unavailable: 'Unavailable' } as const;
  return <StatusPill status={map[status]} label={label[status]} />;
}

function Row({
  label,
  probe,
  children,
}: {
  label: string;
  probe?: Probe;
  children?: React.ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-fg">{label}</p>
        {probe?.detail ? <p className="text-xs text-fg-muted">{probe.detail}</p> : null}
      </div>
      <div className="flex items-center gap-3 text-sm text-fg">
        {children}
        {probe ? <ProbePill status={probe.status} /> : null}
      </div>
    </li>
  );
}

export function SystemHealthCard() {
  const query = useSystemHealth();

  return (
    <section
      aria-labelledby="health-heading"
      className="rounded-xl border border-line bg-surface p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="health-heading" className="font-display text-base font-semibold text-fg">
          System health
        </h2>
        {query.data ? <ProbePill status={query.data.status} /> : null}
      </div>
      {query.isPending ? (
        <div className="space-y-2" aria-busy="true">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : query.error && !query.data ? (
        <ApiErrorState
          error={query.error}
          title="Couldn't load system health"
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
      ) : query.data ? (
        <>
          <ul className="divide-y divide-line">
            <Row label="Database" probe={query.data.database} />
            <Row label="Cache" probe={query.data.redis} />
            <Row label="Job queues" probe={query.data.queues_probe}>
              {query.data.queues
                ? Object.entries(query.data.queues).map(([name, depth]) => (
                    <span key={name} className="text-xs text-fg-muted">
                      {titleCase(name)}:{' '}
                      <span className="font-medium text-fg">{formatNumber(depth)}</span>
                    </span>
                  ))
                : null}
            </Row>
            <Row label="Storage" probe={query.data.storage_probe}>
              <span>{formatBytes(query.data.storage_bytes)}</span>
            </Row>
            <Row label="Error rate">
              <span>
                {query.data.error_rate === null
                  ? 'Not available'
                  : `${(query.data.error_rate * 100).toFixed(2)}%`}
              </span>
              <span className="text-xs text-fg-muted">{query.data.error_rate_scope}</span>
            </Row>
          </ul>
          <p className="mt-3 text-xs text-fg-muted">
            Checked {formatDateTime(query.data.checked_at)}. Refreshes every 30 seconds.
          </p>
        </>
      ) : null}
    </section>
  );
}
