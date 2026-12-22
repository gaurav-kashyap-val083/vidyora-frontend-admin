import { useState } from 'react';

import { ApiErrorState } from '@/components/data/ApiErrorState';
import { BarChart } from '@/components/data/BarChart';
import { ChartCard } from '@/components/data/ChartCard';
import { DonutChart } from '@/components/data/DonutChart';
import { KpiCard } from '@/components/data/KpiCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { Select } from '@/components/ui/Select';
import { errorRequestId } from '@/lib/api/adminErrors';
import {
  OVERVIEW_RANGES,
  useOverviewMetrics,
  type OverviewRange,
} from '@/lib/api/endpoints/adminOverview';
import { formatBytes, formatMoneyMap, formatNumber } from '@/lib/admin/format';
import { RoleGate } from '@/lib/roles';

import { SystemHealthCard } from './SystemHealthCard';
import { TimeseriesSection } from './TimeseriesSection';

const RANGE_LABEL: Record<OverviewRange, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
};
const FINANCE_ROLES = ['finance', 'super_admin'] as const;

function minorToMajor(minor: number, currency: string): number {
  const digits = new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
    .maximumFractionDigits;
  return minor / 10 ** (digits ?? 2);
}

export function OverviewPage() {
  const [range, setRange] = useState<OverviewRange>('7d');
  const query = useOverviewMetrics(range);
  const data = query.data;
  const loading = query.isPending;
  const chartError = query.error
    ? { onRetry: () => void query.refetch(), requestId: errorRequestId(query.error) }
    : null;

  const money = Object.keys({ ...data?.revenue_minor, ...data?.mrr_minor }).map((currency) => ({
    currency,
    revenue: minorToMajor(data?.revenue_minor?.[currency] ?? 0, currency),
    mrr: minorToMajor(data?.mrr_minor?.[currency] ?? 0, currency),
  }));
  const learners = data ? Math.max(0, data.users_total - data.creators_total) : 0;
  const queueData = Object.entries(data?.queue_depth ?? {}).map(([queue, depth]) => ({
    queue,
    depth,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform overview"
        description="Platform-wide numbers and how the system is holding up."
        actions={
          <Select
            label="Date range"
            hideLabel
            value={range}
            onValueChange={(next) => setRange(next as OverviewRange)}
            options={OVERVIEW_RANGES.map((value) => ({ value, label: RANGE_LABEL[value] }))}
            className="w-44"
          />
        }
      />

      {query.error && !data ? (
        <ApiErrorState
          error={query.error}
          title="Couldn't load the overview"
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Total users"
              value={formatNumber(data?.users_total)}
              hint={
                data
                  ? `${formatNumber(data.users_new)} new in ${RANGE_LABEL[range].toLowerCase()}`
                  : undefined
              }
              loading={loading}
            />
            <KpiCard
              label="Active creators"
              value={formatNumber(data?.creators_active)}
              hint={data ? `of ${formatNumber(data.creators_total)} creators` : undefined}
              loading={loading}
            />
            <KpiCard
              label="Watch hours"
              value={
                data?.watch_hours === null || data === undefined
                  ? '—'
                  : formatNumber(Math.round(data.watch_hours))
              }
              hint={RANGE_LABEL[range]}
              loading={loading}
            />
            <KpiCard
              label="Uploads today"
              value={formatNumber(data?.uploads_today)}
              hint={
                data
                  ? `${formatNumber(data.uploads)} in ${RANGE_LABEL[range].toLowerCase()}`
                  : undefined
              }
              loading={loading}
            />
            <KpiCard
              label="Storage used"
              value={data ? formatBytes(data.storage_bytes) : '—'}
              loading={loading}
            />
            <RoleGate minRole="finance" allow={FINANCE_ROLES}>
              <KpiCard
                label="MRR"
                value={data ? formatMoneyMap(data.mrr_minor) : '—'}
                loading={loading}
              />
              <KpiCard
                label="Revenue"
                value={data ? formatMoneyMap(data.revenue_minor) : '—'}
                hint={RANGE_LABEL[range]}
                loading={loading}
              />
              <KpiCard
                label="Churn"
                value={
                  data?.churn_rate === null || data === undefined
                    ? '—'
                    : `${(data.churn_rate * 100).toFixed(1)}%`
                }
                hint={
                  data?.churned_subscriptions == null
                    ? undefined
                    : `${formatNumber(data.churned_subscriptions)} subscriptions ended`
                }
                loading={loading}
              />
            </RoleGate>
          </div>

          <TimeseriesSection />

          <div className="grid gap-4 xl:grid-cols-3">
            <ChartCard
              title="Learners and creators"
              description="Share of all accounts"
              loading={loading}
              error={chartError}
              empty={!loading && data?.users_total === 0}
            >
              <DonutChart
                ariaLabel="Learners and creators"
                data={[
                  { name: 'Learners', value: learners },
                  { name: 'Creators', value: data?.creators_total ?? 0 },
                ]}
                centerLabel={data ? formatNumber(data.users_total) : undefined}
                valueFormatter={formatNumber}
              />
            </ChartCard>
            <RoleGate minRole="finance" allow={FINANCE_ROLES}>
              <ChartCard
                title="Revenue and MRR"
                description={`By currency, ${RANGE_LABEL[range].toLowerCase()}`}
                loading={loading}
                error={chartError}
                empty={!loading && money.length === 0}
                emptyText="No revenue recorded for this period yet."
                className="xl:col-span-2"
              >
                <BarChart
                  ariaLabel="Revenue and MRR by currency"
                  data={money}
                  xKey="currency"
                  series={[
                    { key: 'revenue', label: 'Revenue' },
                    { key: 'mrr', label: 'MRR' },
                  ]}
                  valueFormatter={(value) =>
                    new Intl.NumberFormat('en-IN').format(Math.round(value))
                  }
                />
              </ChartCard>
            </RoleGate>
            <ChartCard
              title="Queue depth"
              description="Jobs waiting right now"
              loading={loading}
              error={chartError}
              empty={!loading && queueData.length === 0}
              emptyText="Queue depth isn't available right now."
            >
              <BarChart
                ariaLabel="Jobs waiting per queue"
                data={queueData}
                xKey="queue"
                series={[{ key: 'depth', label: 'Waiting' }]}
                valueFormatter={formatNumber}
              />
            </ChartCard>
          </div>
        </>
      )}

      <SystemHealthCard />
    </div>
  );
}
