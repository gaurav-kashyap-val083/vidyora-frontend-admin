import { useQuery } from '@tanstack/react-query';

import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import {
  adminPanelApi,
  type PlatformOverview,
  type SystemHealth,
} from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4 shadow-xs">
      <p className="text-sm font-medium text-fg-muted">{label}</p>
      <p className="mt-3 text-2xl font-semibold text-fg">{value.toLocaleString('en-IN')}</p>
    </div>
  );
}

function HealthBadge({ health, failed }: { health?: SystemHealth; failed: boolean }) {
  if (failed) return <Badge variant="danger">System health unavailable</Badge>;
  if (!health) return null;
  return (
    <Badge variant={health.status === 'ok' ? 'success' : 'warning'}>
      System {health.status} · DB {health.database} · Redis {health.redis}
    </Badge>
  );
}

function MetricsGrid({ data }: { data: PlatformOverview }) {
  const cards = [
    ['Total users', data.total_users],
    ['Total channels', data.total_channels],
    ['Open moderation cases', data.open_moderation_cases],
    ['DAU (rollup)', data.dau],
    ['MAU (rollup)', data.mau],
    ['Active creators', data.active_creators],
    ['Watch hours (rollup)', Math.round(data.watch_seconds / 3600)],
    ['Paid channels', data.paid_channels],
  ] as const;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(([label, value]) => (
        <MetricCard key={label} label={label} value={value} />
      ))}
    </div>
  );
}

export function OverviewPage() {
  const overview = useQuery({
    queryKey: ['admin', 'metrics', 'overview'],
    queryFn: ({ signal }) => adminPanelApi.metricsOverview(signal),
  });
  const health = useQuery({
    queryKey: ['admin', 'system', 'health'],
    queryFn: ({ signal }) => adminPanelApi.systemHealth(signal),
  });
  const error = getErrorMessage(overview.error);

  return (
    <div className="space-y-6">
      <PageHeader
        screen="S-33"
        title="Platform overview"
        description="Live counts from the platform database plus the latest daily analytics rollup when available."
        aside={<HealthBadge health={health.data} failed={health.isError} />}
      />

      {error ? <Alert variant="error">Could not load overview metrics. {error}</Alert> : null}

      {overview.isPending ? (
        <p className="text-sm text-fg-muted" role="status">
          Loading metrics…
        </p>
      ) : null}
      {overview.data ? <MetricsGrid data={overview.data} /> : null}
      {overview.data && !overview.data.day ? (
        <Alert>No daily analytics rollup yet. Rollup metrics show as zero.</Alert>
      ) : null}
    </div>
  );
}
