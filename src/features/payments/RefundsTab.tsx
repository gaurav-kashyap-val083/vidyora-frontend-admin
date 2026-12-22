import type { ColumnDef } from '@tanstack/react-table';
import { useMemo, useState } from 'react';

import { DataTable } from '@/components/data/DataTable';
import { FilterBar } from '@/components/data/FilterBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { StatusPill } from '@/components/ui/StatusPill';
import { describeApiError } from '@/features/finance/apiError';
import { formatDateTime } from '@/features/finance/formatDate';
import {
  useAdminRefunds,
  type AdminRefund,
  type RefundFilters,
} from '@/lib/api/endpoints/payments';
import { formatMoney } from '@/lib/utils/money';

const PAGE_SIZE = 25;
const ALL = 'all';

const STATUS_OPTIONS = [
  { value: ALL, label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'succeeded', label: 'Succeeded' },
  { value: 'failed', label: 'Failed' },
];
const PROVIDER_OPTIONS = [
  { value: ALL, label: 'All gateways' },
  { value: 'razorpay', label: 'Razorpay' },
  { value: 'stripe', label: 'Stripe' },
];

interface Draft {
  status: string;
  provider: string;
  from: string;
  to: string;
}
const EMPTY: Draft = { status: ALL, provider: ALL, from: '', to: '' };

function toFilters(draft: Draft, page: number): RefundFilters {
  return {
    status: draft.status === ALL ? undefined : (draft.status as RefundFilters['status']),
    provider: draft.provider === ALL ? undefined : draft.provider,
    from: draft.from || undefined,
    to: draft.to || undefined,
    page,
    page_size: PAGE_SIZE,
  };
}

/** Every refund across orders (GET /admin/refunds). Issuing a refund stays on the order detail. */
export function RefundsTab() {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [page, setPage] = useState(1);
  const refunds = useAdminRefunds(toFilters(draft, page));

  const update = (patch: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setPage(1);
  };
  const activeCount = [
    draft.status !== ALL,
    draft.provider !== ALL,
    draft.from !== '',
    draft.to !== '',
  ].filter(Boolean).length;

  const columns = useMemo<ColumnDef<AdminRefund>[]>(
    () => [
      {
        id: 'order',
        header: 'Order',
        cell: ({ row }) => (
          <span className="font-mono text-[13px]">{row.original.order_number}</span>
        ),
      },
      { id: 'buyer', header: 'Customer', cell: ({ row }) => row.original.buyer_email },
      {
        id: 'amount',
        header: 'Amount',
        cell: ({ row }) => (
          <span className="tabular-nums">
            {formatMoney(row.original.amount_minor, row.original.currency)}
          </span>
        ),
      },
      {
        id: 'provider',
        header: 'Gateway',
        cell: ({ row }) => <span className="capitalize">{row.original.provider}</span>,
      },
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      {
        id: 'reason',
        header: 'Reason',
        cell: ({ row }) => <span className="line-clamp-2 max-w-xs">{row.original.reason}</span>,
      },
      {
        id: 'reference',
        header: 'Gateway reference',
        cell: ({ row }) =>
          row.original.gateway_refund_id ? (
            <span className="font-mono text-[13px]">{row.original.gateway_refund_id}</span>
          ) : (
            '—'
          ),
      },
      {
        id: 'created',
        header: 'Created',
        cell: ({ row }) => formatDateTime(row.original.created_at),
      },
    ],
    [],
  );

  const failure = refunds.isError ? describeApiError(refunds.error) : null;

  return (
    <DataTable
      caption="Refunds"
      data={refunds.data?.items ?? []}
      columns={columns}
      getRowId={(refund) => refund.id}
      isLoading={refunds.isLoading}
      error={
        failure
          ? {
              title: 'Couldn’t load refunds',
              description: failure.message,
              onRetry: () => void refunds.refetch(),
              requestId: failure.requestId,
            }
          : null
      }
      pagination={{
        page,
        pageSize: PAGE_SIZE,
        total: refunds.data?.total ?? 0,
        onPageChange: setPage,
      }}
      enableColumnVisibility={false}
      emptyState={
        <EmptyState
          headingLevel="h3"
          title={activeCount > 0 ? 'No refunds match these filters' : 'No refunds yet'}
          description={
            activeCount > 0
              ? 'Try a broader range or clear the filters.'
              : 'Refunds you issue from an order show up here.'
          }
          action={
            activeCount > 0 ? { label: 'Clear filters', onClick: () => update(EMPTY) } : undefined
          }
        />
      }
      toolbar={
        <FilterBar label="Filter refunds" activeCount={activeCount} onReset={() => update(EMPTY)}>
          <Select
            label="Status"
            value={draft.status}
            onValueChange={(status) => update({ status })}
            options={STATUS_OPTIONS}
            className="w-44"
          />
          <Select
            label="Gateway"
            value={draft.provider}
            onValueChange={(provider) => update({ provider })}
            options={PROVIDER_OPTIONS}
            className="w-40"
          />
          <Input
            label="From"
            type="date"
            value={draft.from}
            max={draft.to || undefined}
            onChange={(event) => update({ from: event.target.value })}
          />
          <Input
            label="To"
            type="date"
            value={draft.to}
            min={draft.from || undefined}
            onChange={(event) => update({ to: event.target.value })}
          />
        </FilterBar>
      }
    />
  );
}
