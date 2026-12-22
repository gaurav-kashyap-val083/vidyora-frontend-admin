import type { ColumnDef } from '@tanstack/react-table';
import { useMemo, useState } from 'react';

import { DataTable } from '@/components/data/DataTable';
import { FilterBar } from '@/components/data/FilterBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { StatusPill } from '@/components/ui/StatusPill';
import { describeApiError } from '@/features/finance/apiError';
import { formatDateTime } from '@/features/finance/formatDate';
import { useAdminOrders, type AdminOrder, type OrderFilters } from '@/lib/api/endpoints/payments';
import { formatMoney } from '@/lib/utils/money';

import { OrderDetailSheet } from './OrderDetailSheet';

const PAGE_SIZE = 25;
const ALL = 'all';

const STATUS_OPTIONS = [
  { value: ALL, label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'failed', label: 'Failed' },
  { value: 'canceled', label: 'Canceled' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'partially_refunded', label: 'Partially refunded' },
];
const GATEWAY_OPTIONS = [
  { value: ALL, label: 'All gateways' },
  { value: 'razorpay', label: 'Razorpay' },
  { value: 'stripe', label: 'Stripe' },
];
const CURRENCY_OPTIONS = [
  { value: ALL, label: 'All currencies' },
  { value: 'INR', label: 'INR' },
  { value: 'USD', label: 'USD' },
];

interface Draft {
  status: string;
  gateway: string;
  currency: string;
  q: string;
  from: string;
  to: string;
}

const EMPTY: Draft = { status: ALL, gateway: ALL, currency: ALL, q: '', from: '', to: '' };

function toFilters(draft: Draft, page: number): OrderFilters {
  return {
    status: draft.status === ALL ? undefined : (draft.status as OrderFilters['status']),
    gateway: draft.gateway === ALL ? undefined : (draft.gateway as OrderFilters['gateway']),
    currency: draft.currency === ALL ? undefined : draft.currency,
    q: draft.q || undefined,
    from: draft.from || undefined,
    to: draft.to || undefined,
    page,
    page_size: PAGE_SIZE,
  };
}

export function OrdersTab() {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [page, setPage] = useState(1);
  const [openOrderId, setOpenOrderId] = useState<string | null>(null);
  const orders = useAdminOrders(toFilters(draft, page));

  const update = (patch: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setPage(1);
  };
  const activeCount = [
    draft.status !== ALL,
    draft.gateway !== ALL,
    draft.currency !== ALL,
    draft.q !== '',
    draft.from !== '',
    draft.to !== '',
  ].filter(Boolean).length;

  const columns = useMemo<ColumnDef<AdminOrder>[]>(
    () => [
      {
        id: 'number',
        header: 'Order',
        cell: ({ row }) => <span className="font-mono text-[13px]">{row.original.number}</span>,
      },
      { id: 'customer', header: 'Customer', cell: ({ row }) => row.original.buyer_email },
      {
        id: 'amount',
        header: 'Amount',
        cell: ({ row }) => (
          <span className="tabular-nums">
            {formatMoney(row.original.total_minor, row.original.currency)}
          </span>
        ),
      },
      {
        id: 'gateway',
        header: 'Gateway',
        cell: ({ row }) => <span className="capitalize">{row.original.gateway}</span>,
      },
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      {
        id: 'created',
        header: 'Created',
        cell: ({ row }) => formatDateTime(row.original.created_at),
      },
    ],
    [],
  );

  const failure = orders.isError ? describeApiError(orders.error) : null;

  return (
    <>
      <DataTable
        caption="Orders"
        data={orders.data?.items ?? []}
        columns={columns}
        getRowId={(order) => order.id}
        isLoading={orders.isLoading}
        error={
          failure
            ? {
                title: 'Couldn’t load orders',
                description: failure.message,
                onRetry: () => void orders.refetch(),
                requestId: failure.requestId,
              }
            : null
        }
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: orders.data?.total ?? 0,
          onPageChange: setPage,
        }}
        onRowActivate={(order) => setOpenOrderId(order.id)}
        enableColumnVisibility={false}
        emptyState={
          <EmptyState
            headingLevel="h3"
            title={activeCount > 0 ? 'No orders match these filters' : 'No orders yet'}
            description={
              activeCount > 0
                ? 'Try a broader search or clear the filters.'
                : 'Orders appear here as soon as someone buys.'
            }
            action={
              activeCount > 0 ? { label: 'Clear filters', onClick: () => update(EMPTY) } : undefined
            }
          />
        }
        toolbar={
          <FilterBar label="Filter orders" activeCount={activeCount} onReset={() => update(EMPTY)}>
            <SearchInput
              label="Search orders"
              placeholder="Order number or email"
              onSearch={(q) => update({ q })}
            />
            <Select
              label="Status"
              value={draft.status}
              onValueChange={(status) => update({ status })}
              options={STATUS_OPTIONS}
              className="w-44"
            />
            <Select
              label="Gateway"
              value={draft.gateway}
              onValueChange={(gateway) => update({ gateway })}
              options={GATEWAY_OPTIONS}
              className="w-40"
            />
            <Select
              label="Currency"
              value={draft.currency}
              onValueChange={(currency) => update({ currency })}
              options={CURRENCY_OPTIONS}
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
      <OrderDetailSheet orderId={openOrderId} onClose={() => setOpenOrderId(null)} />
    </>
  );
}
