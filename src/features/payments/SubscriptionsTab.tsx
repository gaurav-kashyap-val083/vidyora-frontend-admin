import type { ColumnDef } from '@tanstack/react-table';
import { useMemo, useState } from 'react';

import { DataTable } from '@/components/data/DataTable';
import { FilterBar } from '@/components/data/FilterBar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { StatusPill } from '@/components/ui/StatusPill';
import { describeApiError } from '@/features/finance/apiError';
import { formatDate } from '@/features/finance/formatDate';
import { PlanOverrideDialog } from '@/features/plans/PlanOverrideDialog';
import {
  useAdminSubscriptions,
  type AdminSubscription,
  type SubscriptionFilters,
} from '@/lib/api/endpoints/payments';
import { useAdminPlans } from '@/lib/api/endpoints/plans';
import { RoleGate } from '@/lib/roles';
import { formatMoney } from '@/lib/utils/money';

import { CancelSubscriptionDialog } from './CancelSubscriptionDialog';

const PAGE_SIZE = 25;
const ALL = 'all';

const STATUS_OPTIONS = [
  { value: ALL, label: 'All statuses' },
  { value: 'trialing', label: 'Trialing' },
  { value: 'active', label: 'Active' },
  { value: 'past_due', label: 'Past due' },
  { value: 'canceled', label: 'Canceled' },
  { value: 'expired', label: 'Expired' },
];
const BILLING_OPTIONS = [
  { value: ALL, label: 'Paid and comped' },
  { value: 'paid', label: 'Paid only' },
  { value: 'comped', label: 'Comped only' },
];

interface Draft {
  status: string;
  plan: string;
  billing: string;
  q: string;
}
const EMPTY: Draft = { status: ALL, plan: ALL, billing: ALL, q: '' };

function toFilters(draft: Draft, page: number): SubscriptionFilters {
  return {
    status: draft.status === ALL ? undefined : (draft.status as SubscriptionFilters['status']),
    plan_id: draft.plan === ALL ? undefined : draft.plan,
    is_override: draft.billing === ALL ? undefined : draft.billing === 'comped',
    q: draft.q || undefined,
    page,
    page_size: PAGE_SIZE,
  };
}

/** Paid, live and not already ending. Comped (override) plans end through the plan override. */
function canCancel(subscription: AdminSubscription): boolean {
  return (
    !subscription.is_override &&
    !subscription.cancel_at_period_end &&
    ['active', 'trialing', 'past_due'].includes(subscription.status)
  );
}

function DunningState({ subscription }: { subscription: AdminSubscription }) {
  if (subscription.status !== 'past_due') return <span className="text-fg-muted">—</span>;
  const graceOver = subscription.grace_until && new Date(subscription.grace_until) < new Date();
  return (
    <Badge variant={graceOver ? 'danger' : 'warning'}>
      {subscription.grace_until
        ? graceOver
          ? `Grace ended ${formatDate(subscription.grace_until)}`
          : `Retrying until ${formatDate(subscription.grace_until)}`
        : 'Payment retrying'}
    </Badge>
  );
}

export function SubscriptionsTab() {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [page, setPage] = useState(1);
  const [overrideTarget, setOverrideTarget] = useState<AdminSubscription | null>(null);
  const [cancelTarget, setCancelTarget] = useState<AdminSubscription | null>(null);
  const subscriptions = useAdminSubscriptions(toFilters(draft, page));
  const plans = useAdminPlans();

  const update = (patch: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setPage(1);
  };
  const activeCount = [
    draft.status !== ALL,
    draft.plan !== ALL,
    draft.billing !== ALL,
    draft.q !== '',
  ].filter(Boolean).length;

  const planOptions = [
    { value: ALL, label: 'All plans' },
    ...(plans.data ?? []).map((plan) => ({ value: plan.id, label: plan.name })),
  ];

  const columns = useMemo<ColumnDef<AdminSubscription>[]>(
    () => [
      {
        id: 'channel',
        header: 'Channel',
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="font-medium text-fg">{row.original.channel_name}</p>
            <p className="text-xs text-fg-muted">@{row.original.channel_handle}</p>
          </div>
        ),
      },
      {
        id: 'plan',
        header: 'Plan',
        cell: ({ row }) => (
          <span className="flex items-center gap-1.5">
            <span className="capitalize">{row.original.plan_key}</span>
            {row.original.is_override ? <Badge variant="accent">Comped</Badge> : null}
          </span>
        ),
      },
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      {
        id: 'dunning',
        header: 'Dunning',
        cell: ({ row }) => <DunningState subscription={row.original} />,
      },
      {
        id: 'billing',
        header: 'Billing',
        cell: ({ row }) => {
          const { amount_minor, currency, interval, is_override } = row.original;
          if (is_override) return <span className="text-fg-muted">Not charged</span>;
          if (amount_minor === null || amount_minor === undefined || !currency)
            return <span className="text-fg-muted">—</span>;
          return (
            <span className="tabular-nums">
              {formatMoney(amount_minor, currency)}
              {interval ? ` / ${interval === 'year' ? 'yr' : 'mo'}` : ''}
            </span>
          );
        },
      },
      {
        id: 'period',
        header: 'Current period ends',
        cell: ({ row }) => (
          <span>
            {formatDate(row.original.current_period_end)}
            {row.original.cancel_at_period_end ? (
              <span className="block text-xs text-warning-700 dark:text-warning-100">
                Cancels at period end
              </span>
            ) : null}
          </span>
        ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        enableHiding: false,
        cell: ({ row }) => (
          <RoleGate minRole="finance">
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                size="sm"
                variant="secondary"
                aria-label={`Override plan for ${row.original.channel_name}`}
                onClick={() => setOverrideTarget(row.original)}
              >
                Override plan
              </Button>
              {canCancel(row.original) ? (
                <Button
                  size="sm"
                  variant="secondary"
                  aria-label={`Cancel subscription for ${row.original.channel_name}`}
                  onClick={() => setCancelTarget(row.original)}
                >
                  Cancel
                </Button>
              ) : null}
            </div>
          </RoleGate>
        ),
      },
    ],
    [],
  );

  const failure = subscriptions.isError ? describeApiError(subscriptions.error) : null;

  return (
    <>
      <DataTable
        caption="Subscriptions"
        data={subscriptions.data?.items ?? []}
        columns={columns}
        getRowId={(subscription) => subscription.id}
        isLoading={subscriptions.isLoading}
        error={
          failure
            ? {
                title: 'Couldn’t load subscriptions',
                description: failure.message,
                onRetry: () => void subscriptions.refetch(),
                requestId: failure.requestId,
              }
            : null
        }
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: subscriptions.data?.total ?? 0,
          onPageChange: setPage,
        }}
        enableColumnVisibility={false}
        emptyState={
          <EmptyState
            headingLevel="h3"
            title={
              activeCount > 0 ? 'No subscriptions match these filters' : 'No subscriptions yet'
            }
            description={
              activeCount > 0
                ? 'Try a broader search or clear the filters.'
                : 'Paid creator plans show up here once channels subscribe.'
            }
            action={
              activeCount > 0 ? { label: 'Clear filters', onClick: () => update(EMPTY) } : undefined
            }
          />
        }
        toolbar={
          <FilterBar
            label="Filter subscriptions"
            activeCount={activeCount}
            onReset={() => update(EMPTY)}
          >
            <SearchInput
              label="Search subscriptions"
              placeholder="Channel name or handle"
              onSearch={(q) => update({ q })}
            />
            <Select
              label="Status"
              value={draft.status}
              onValueChange={(status) => update({ status })}
              options={STATUS_OPTIONS}
              className="w-40"
            />
            <Select
              label="Plan"
              value={draft.plan}
              onValueChange={(plan) => update({ plan })}
              options={planOptions}
              className="w-40"
            />
            <Select
              label="Billing"
              value={draft.billing}
              onValueChange={(billing) => update({ billing })}
              options={BILLING_OPTIONS}
              className="w-44"
            />
          </FilterBar>
        }
      />
      <CancelSubscriptionDialog subscription={cancelTarget} onClose={() => setCancelTarget(null)} />
      {overrideTarget ? (
        <PlanOverrideDialog
          channelId={overrideTarget.channel_id}
          channelLabel={`@${overrideTarget.channel_handle}`}
          open
          onOpenChange={(open) => (!open ? setOverrideTarget(null) : undefined)}
        />
      ) : null}
    </>
  );
}
