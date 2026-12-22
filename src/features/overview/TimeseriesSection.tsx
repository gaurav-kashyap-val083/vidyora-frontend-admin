import { format, parseISO } from 'date-fns';
import { useMemo, useState } from 'react';

import { LineChart } from '@/components/data/LineChart';
import { ChartCard } from '@/components/data/ChartCard';
import { Select } from '@/components/ui/Select';
import { formatNumber } from '@/lib/admin/format';
import { errorRequestId } from '@/lib/api/adminErrors';
import {
  useMetricTimeseries,
  type TimeseriesInterval,
  type TimeseriesMetric,
  type TimeseriesRange,
  type TimeseriesSeries,
} from '@/lib/api/endpoints/adminTimeseries';
import { hasAnyRole, useAdminRole } from '@/lib/roles';
import { formatMoney, formatMoneyCompact } from '@/lib/utils/money';

const FINANCE_ROLES = ['finance', 'super_admin'] as const;

const METRIC_LABEL: Record<TimeseriesMetric, string> = {
  users: 'New users',
  creators: 'Active creators',
  uploads: 'Uploads',
  watch_hours: 'Watch hours',
  revenue: 'Revenue',
  mrr: 'MRR',
};
const FINANCE_METRICS: readonly TimeseriesMetric[] = ['revenue', 'mrr'];
const GENERAL_METRICS: readonly TimeseriesMetric[] = [
  'users',
  'creators',
  'uploads',
  'watch_hours',
];

const RANGE_LABEL: Record<TimeseriesRange, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
  '12m': 'Last 12 months',
};
const INTERVAL_LABEL: Record<TimeseriesInterval, string> = {
  day: 'By day',
  week: 'By week',
  month: 'By month',
};
/** A sensible bucket size per range keeps the chart readable; the admin can still override it. */
const DEFAULT_INTERVAL: Record<TimeseriesRange, TimeseriesInterval> = {
  '7d': 'day',
  '30d': 'day',
  '90d': 'week',
  '12m': 'month',
};

function bucketLabel(bucket: string, interval: TimeseriesInterval): string {
  return format(parseISO(bucket), interval === 'month' ? 'MMM yyyy' : 'd MMM');
}

function toChartData(series: TimeseriesSeries, interval: TimeseriesInterval) {
  return series.points.map((point) => ({
    label: bucketLabel(point.bucket, interval),
    value: point.value,
  }));
}

function numberFormatter(metric: TimeseriesMetric) {
  return metric === 'watch_hours'
    ? (value: number) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 }).format(value)
    : formatNumber;
}

/** Trend charts from GET /admin/metrics/timeseries. Revenue and MRR are finance and above. */
export function TimeseriesSection() {
  const role = useAdminRole();
  const canSeeMoney = hasAnyRole(role, FINANCE_ROLES);
  const [metric, setMetric] = useState<TimeseriesMetric>('users');
  const [range, setRange] = useState<TimeseriesRange>('30d');
  const [interval, setBucketSize] = useState<TimeseriesInterval>('day');

  const metrics = canSeeMoney ? [...GENERAL_METRICS, ...FINANCE_METRICS] : GENERAL_METRICS;
  const allowed = metrics.includes(metric) ? metric : 'users';
  const query = useMetricTimeseries({ metric: allowed, range, interval });
  const data = query.data;
  const isMoney = allowed === 'revenue' || allowed === 'mrr';
  const loading = query.isPending;
  const populated = useMemo(
    () => (data?.series ?? []).filter((series) => series.points.length > 0),
    [data],
  );

  return (
    <ChartCard
      title="Trends"
      description={`${METRIC_LABEL[allowed]}, ${RANGE_LABEL[range].toLowerCase()}${
        data ? ` (${data.from_date} to ${data.to_date})` : ''
      }`}
      loading={loading}
      error={
        query.error && !data
          ? { onRetry: () => void query.refetch(), requestId: errorRequestId(query.error) }
          : null
      }
      empty={!loading && populated.length === 0}
      emptyText="No data for this period yet."
      actions={
        <div className="flex flex-wrap gap-2">
          <Select
            label="Metric"
            hideLabel
            value={allowed}
            onValueChange={(next) => setMetric(next as TimeseriesMetric)}
            options={metrics.map((value) => ({ value, label: METRIC_LABEL[value] }))}
            className="w-40"
          />
          <Select
            label="Trend range"
            hideLabel
            value={range}
            onValueChange={(next) => {
              const nextRange = next as TimeseriesRange;
              setRange(nextRange);
              setBucketSize(DEFAULT_INTERVAL[nextRange]);
            }}
            options={(Object.keys(RANGE_LABEL) as TimeseriesRange[]).map((value) => ({
              value,
              label: RANGE_LABEL[value],
            }))}
            className="w-40"
          />
          <Select
            label="Trend interval"
            hideLabel
            value={interval}
            onValueChange={(next) => setBucketSize(next as TimeseriesInterval)}
            options={(Object.keys(INTERVAL_LABEL) as TimeseriesInterval[]).map((value) => ({
              value,
              label: INTERVAL_LABEL[value],
            }))}
            className="w-32"
          />
        </div>
      }
    >
      <div className="space-y-6">
        {populated.map((series) => {
          const currency = series.currency;
          const label = currency ? `${METRIC_LABEL[allowed]} (${currency})` : METRIC_LABEL[allowed];
          return (
            <div key={currency ?? 'all'}>
              {isMoney && currency ? (
                <h3 className="mb-2 text-sm font-semibold text-fg">{currency}</h3>
              ) : null}
              <LineChart
                ariaLabel={`${label} ${RANGE_LABEL[range].toLowerCase()}`}
                data={toChartData(series, interval)}
                xKey="label"
                series={[{ key: 'value', label }]}
                valueFormatter={
                  isMoney && currency
                    ? (value) => formatMoneyCompact(value, currency)
                    : numberFormatter(allowed)
                }
              />
              {isMoney && currency ? (
                <p className="mt-1 text-xs text-fg-muted">
                  Latest bucket:{' '}
                  {formatMoney(series.points[series.points.length - 1]?.value ?? 0, currency)}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </ChartCard>
  );
}
