import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import { StatusBadge } from '@/components/layout/StatusBadge';
import { Alert } from '@/components/ui/Alert';
import {
  adminPanelApi,
  type PlatformOverview,
  type SystemHealth,
} from '@/lib/api/endpoints/adminPanel';
import { formatBytes, formatDateTime, getErrorMessage } from '@/lib/utils/format';

type PeriodOption = '7d' | '30d' | '90d';
type TrendMetric = 'new_users' | 'active_creators' | 'uploads';
type Granularity = 'day' | 'week';

const SELECT_CLASS =
  'h-9 rounded-lg border border-line bg-surface px-3 text-sm text-fg shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function HealthSection({
  health,
  healthFailed,
  overview,
  checkedAt,
}: {
  health?: SystemHealth;
  healthFailed: boolean;
  overview?: PlatformOverview;
  checkedAt?: number;
}) {
  const overallStatus = healthFailed
    ? 'error'
    : health?.status === 'ok'
      ? 'healthy'
      : (health?.status ?? 'skipped');

  return (
    <section className="rounded-xl border border-line bg-surface p-5 shadow-xs">
      <div className="flex items-center justify-between gap-3 pb-3">
        <h2 className="text-sm font-semibold text-fg">System health</h2>
        <StatusBadge
          status={overallStatus}
          label={healthFailed ? 'Unavailable' : health?.status === 'ok' ? 'Healthy' : 'Degraded'}
        />
      </div>

      <div className="divide-y divide-line/80 border-t border-line/80 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 py-3">
          <span className="font-medium text-fg">Database</span>
          <StatusBadge
            status={health?.database === 'ok' ? 'healthy' : (health?.database ?? 'skipped')}
            label={health?.database === 'ok' ? 'Healthy' : 'Error'}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 py-3">
          <span className="font-medium text-fg">Cache</span>
          <StatusBadge
            status={health?.redis === 'ok' ? 'healthy' : (health?.redis ?? 'skipped')}
            label={
              health?.redis === 'ok' ? 'Healthy' : health?.redis === 'skipped' ? 'Skipped' : 'Error'
            }
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 py-3">
          <span className="font-medium text-fg">Job queues</span>
          <div className="flex flex-wrap items-center gap-3 text-xs text-fg-muted">
            <span>Telemetry unavailable via health API</span>
            <StatusBadge
              status={health?.status === 'ok' ? 'healthy' : 'skipped'}
              label={health?.status === 'ok' ? 'Healthy' : 'Unknown'}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 py-3">
          <span className="font-medium text-fg">Storage</span>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-fg">
              {overview ? formatBytes(overview.storage_bytes) : '—'}
            </span>
            <StatusBadge status="healthy" label="Healthy" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 py-3">
          <span className="font-medium text-fg">Open moderation</span>
          <div className="flex items-center gap-3 text-xs text-fg-muted">
            <span className="font-medium text-fg">
              {overview ? overview.open_moderation_cases.toLocaleString('en-IN') : '—'}
            </span>
            <span>open cases</span>
          </div>
        </div>
      </div>

      <p className="mt-2 text-xs text-fg-muted">
        Checked {checkedAt ? formatDateTime(new Date(checkedAt).toISOString()) : '—'}. Refreshes
        every 30 seconds.
      </p>
    </section>
  );
}

export function OverviewPage() {
  const [period, setPeriod] = useState<PeriodOption>('7d');
  const [trendMetric, setTrendMetric] = useState<TrendMetric>('new_users');
  const [trendRange, setTrendRange] = useState<PeriodOption>('30d');
  const [granularity, setGranularity] = useState<Granularity>('day');

  const overview = useQuery({
    queryKey: ['admin', 'metrics', 'overview'],
    queryFn: ({ signal }) => adminPanelApi.metricsOverview(signal),
    refetchInterval: 30_000,
  });

  const health = useQuery({
    queryKey: ['admin', 'system', 'health'],
    queryFn: ({ signal }) => adminPanelApi.systemHealth(signal),
    refetchInterval: 30_000,
  });

  const error = getErrorMessage(overview.error);
  const data = overview.data;

  const churnRate = useMemo(() => {
    if (!data) return '0.0%';
    const denom = data.paid_channels + data.churned_channels;
    if (denom === 0) return '0.0%';
    return `${((data.churned_channels / denom) * 100).toFixed(1)}%`;
  }, [data]);

  const accountShareData = useMemo(() => {
    if (!data) return [];
    const creators = Math.max(0, data.active_creators);
    const learners = Math.max(0, data.total_users - creators);
    if (learners === 0 && creators === 0) {
      return [{ name: 'Accounts', value: 1, empty: true }];
    }
    return [
      { name: 'Learners', value: learners, empty: false },
      { name: 'Creators', value: creators, empty: false },
    ];
  }, [data]);

  const trendSeries = useMemo(() => {
    if (!data) return [];
    const label = data.day || 'Latest rollup';
    const metricVal =
      trendMetric === 'new_users'
        ? data.new_users
        : trendMetric === 'active_creators'
          ? data.active_creators
          : data.uploads;
    return [{ date: label, value: metricVal }];
  }, [data, trendMetric]);

  const queueChartData = useMemo(
    () => [
      { queue: 'media', waiting: 0 },
      { queue: 'default', waiting: 0 },
      { queue: 'analytics', waiting: 0 },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Overview"
        title="Platform overview"
        description="Platform-wide numbers and how the system is holding up."
        aside={
          <select
            aria-label="Overview period"
            className={SELECT_CLASS}
            value={period}
            onChange={(event) => setPeriod(event.target.value as PeriodOption)}
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        }
      />

      {error ? <Alert variant="error">Could not load overview metrics. {error}</Alert> : null}

      {overview.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" role="status">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xl border border-line bg-surface p-4"
            />
          ))}
        </div>
      ) : null}

      {data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total users"
              value={data.total_users}
              hint={`${data.new_users.toLocaleString('en-IN')} new in rollup`}
            />
            <StatCard
              label="Active creators"
              value={data.active_creators}
              hint={`of ${data.total_channels.toLocaleString('en-IN')} channels`}
            />
            <StatCard
              label="Watch hours"
              value={Math.round(data.watch_seconds / 3600)}
              hint={data.day ? `Rollup ${data.day}` : 'Latest rollup'}
            />
            <StatCard
              label="Uploads today"
              value={data.uploads}
              hint={`${data.dau.toLocaleString('en-IN')} daily active users`}
            />
            <StatCard
              label="Storage used"
              value={formatBytes(data.storage_bytes)}
              hint={`${data.mau.toLocaleString('en-IN')} monthly active`}
            />
            <StatCard
              label="MRR"
              value="—"
              hint={`${data.paid_channels.toLocaleString('en-IN')} paid channels`}
            />
            <StatCard label="Revenue" value="—" hint="Billing disabled in Phase 2" />
            <StatCard
              label="Churn"
              value={churnRate}
              hint={`${data.churned_channels.toLocaleString('en-IN')} subscriptions ended`}
            />
          </div>

          {!data.day ? (
            <Alert>No daily analytics rollup yet. Rollup metrics show as zero.</Alert>
          ) : null}

          <section className="rounded-xl border border-line bg-surface p-5 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-fg">Trends</h2>
                <p className="mt-0.5 text-xs text-fg-muted">
                  {trendMetric === 'new_users'
                    ? 'New users'
                    : trendMetric === 'active_creators'
                      ? 'Active creators'
                      : 'Uploads'}
                  ,{' '}
                  {trendRange === '7d'
                    ? 'last 7 days'
                    : trendRange === '30d'
                      ? 'last 30 days'
                      : 'last 90 days'}
                  {data.day ? ` (${data.day})` : ''}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Trend metric"
                  className={SELECT_CLASS}
                  value={trendMetric}
                  onChange={(event) => setTrendMetric(event.target.value as TrendMetric)}
                >
                  <option value="new_users">New users</option>
                  <option value="active_creators">Active creators</option>
                  <option value="uploads">Uploads</option>
                </select>
                <select
                  aria-label="Trend range"
                  className={SELECT_CLASS}
                  value={trendRange}
                  onChange={(event) => setTrendRange(event.target.value as PeriodOption)}
                >
                  <option value="30d">Last 30 days</option>
                  <option value="7d">Last 7 days</option>
                  <option value="90d">Last 90 days</option>
                </select>
                <select
                  aria-label="Trend granularity"
                  className={SELECT_CLASS}
                  value={granularity}
                  onChange={(event) => setGranularity(event.target.value as Granularity)}
                >
                  <option value="day">By day</option>
                  <option value="week">By week</option>
                </select>
              </div>
            </div>

            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendSeries} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#5B21B6"
                    strokeWidth={2}
                    dot={{ r: 4, fill: '#5B21B6' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs text-fg-muted">
              Showing latest aggregate rollup snapshot. Multi-day trend series API is not yet
              exposed.
            </p>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-line bg-surface p-5 shadow-xs">
              <h2 className="text-sm font-semibold text-fg">Learners and creators</h2>
              <p className="mt-0.5 text-xs text-fg-muted">Share of all accounts</p>

              <div className="relative mt-4 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={accountShareData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={84}
                      paddingAngle={2}
                      strokeWidth={0}
                    >
                      {accountShareData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={entry.empty ? '#E2E8F0' : idx === 0 ? '#5B21B6' : '#F97C07'}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-2xl font-bold text-fg">
                    {data.total_users.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-fg-muted">Accounts</span>
                </div>
              </div>

              <div className="mt-2 flex items-center gap-4 text-xs text-fg-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                  Learners (
                  {Math.max(0, data.total_users - data.active_creators).toLocaleString('en-IN')})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                  Creators ({data.active_creators.toLocaleString('en-IN')})
                </span>
              </div>
            </section>

            <section className="flex flex-col rounded-xl border border-line bg-surface p-5 shadow-xs">
              <div>
                <h2 className="text-sm font-semibold text-fg">Revenue and MRR</h2>
                <p className="mt-0.5 text-xs text-fg-muted">By currency, last 7 days</p>
              </div>
              <div className="flex flex-1 items-center justify-center py-12 text-center text-sm font-medium text-fg-muted">
                No revenue recorded for this period yet.
              </div>
            </section>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-line bg-surface p-5 shadow-xs">
              <h2 className="text-sm font-semibold text-fg">Queue depth</h2>
              <p className="mt-0.5 text-xs text-fg-muted">Jobs waiting right now</p>
              <div className="mt-4 h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={queueChartData}
                    margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="queue"
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 4]}
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Bar dataKey="waiting" fill="#5B21B6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-fg-muted">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                Waiting (live queue counts unavailable from current health endpoint)
              </p>
            </section>

            <HealthSection
              health={health.data}
              healthFailed={health.isError}
              overview={data}
              checkedAt={health.dataUpdatedAt || overview.dataUpdatedAt}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
