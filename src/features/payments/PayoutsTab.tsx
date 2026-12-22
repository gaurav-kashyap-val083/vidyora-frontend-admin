import type { ColumnDef } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';

import { DataTable } from '@/components/data/DataTable';
import { FilterBar } from '@/components/data/FilterBar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Select } from '@/components/ui/Select';
import { StatusPill } from '@/components/ui/StatusPill';
import { describeApiError } from '@/features/finance/apiError';
import { formatDateTime } from '@/features/finance/formatDate';
import {
  useAdminPayouts,
  type AdminPayout,
  type PayoutFilters,
} from '@/lib/api/endpoints/payments';
import { RoleGate } from '@/lib/roles';
import { formatMoney } from '@/lib/utils/money';

import { CreatePayoutDialog } from './CreatePayoutDialog';
import { MarkPayoutPaidDialog } from './MarkPayoutPaidDialog';

const PAGE_SIZE = 25;
const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'failed', label: 'Failed' },
  { value: 'all', label: 'All statuses' },
];

export function PayoutsTab() {
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<AdminPayout | null>(null);
  const [creating, setCreating] = useState(false);
  const filters: PayoutFilters = {
    status: status === 'all' ? undefined : (status as PayoutFilters['status']),
    page,
    page_size: PAGE_SIZE,
  };
  const payouts = useAdminPayouts(filters);

  const columns = useMemo<ColumnDef<AdminPayout>[]>(
    () => [
      {
        id: 'channel',
        header: 'Creator',
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="font-medium text-fg">{row.original.channel_name}</p>
            <p className="text-xs text-fg-muted">@{row.original.channel_handle}</p>
          </div>
        ),
      },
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
        id: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      {
        id: 'method',
        header: 'Payout method',
        cell: ({ row }) =>
          row.original.payout_method ? (
            <span>
              <span className="capitalize">{row.original.payout_method}</span>
              {row.original.payout_hint ? (
                <span className="block font-mono text-[13px] text-fg-muted">
                  {row.original.payout_hint}
                </span>
              ) : null}
            </span>
          ) : (
            <Badge variant="warning">No payout account</Badge>
          ),
      },
      {
        id: 'pan',
        header: 'PAN',
        cell: ({ row }) =>
          row.original.pan_verified === null || row.original.pan_verified === undefined ? (
            <span className="text-fg-muted">—</span>
          ) : (
            <StatusPill status={row.original.pan_verified ? 'verified' : 'unverified'} />
          ),
      },
      {
        id: 'reference',
        header: 'Reference',
        cell: ({ row }) =>
          row.original.reference ? (
            <span className="font-mono text-[13px]">{row.original.reference}</span>
          ) : (
            '—'
          ),
      },
      {
        id: 'when',
        header: 'Queued / paid',
        cell: ({ row }) => formatDateTime(row.original.processed_at ?? row.original.created_at),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        enableHiding: false,
        cell: ({ row }) =>
          row.original.status === 'pending' ? (
            <RoleGate minRole="finance">
              <Button
                size="sm"
                variant="secondary"
                aria-label={`Mark payout for ${row.original.channel_name} as paid`}
                onClick={() => setTarget(row.original)}
              >
                Mark paid
              </Button>
            </RoleGate>
          ) : null,
      },
    ],
    [],
  );

  const failure = payouts.isError ? describeApiError(payouts.error) : null;

  return (
    <>
      <RoleGate minRole="finance">
        <div className="mb-3 flex justify-end">
          <Button onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            Create payout
          </Button>
        </div>
      </RoleGate>
      <DataTable
        caption="Creator payouts"
        data={payouts.data?.items ?? []}
        columns={columns}
        getRowId={(payout) => payout.id}
        isLoading={payouts.isLoading}
        error={
          failure
            ? {
                title: 'Couldn’t load payouts',
                description: failure.message,
                onRetry: () => void payouts.refetch(),
                requestId: failure.requestId,
              }
            : null
        }
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: payouts.data?.total ?? 0,
          onPageChange: setPage,
        }}
        enableColumnVisibility={false}
        emptyState={
          <EmptyState
            headingLevel="h3"
            title={status === 'pending' ? 'No payouts waiting' : 'No payouts here'}
            description={
              status === 'pending'
                ? 'You’re all caught up. Creators whose balance passes the threshold are queued here.'
                : 'Try another status.'
            }
          />
        }
        toolbar={
          <FilterBar label="Filter payouts">
            <Select
              label="Status"
              value={status}
              onValueChange={(next) => {
                setStatus(next);
                setPage(1);
              }}
              options={STATUS_OPTIONS}
              className="w-44"
            />
          </FilterBar>
        }
      />
      <MarkPayoutPaidDialog payout={target} onClose={() => setTarget(null)} />
      <CreatePayoutDialog open={creating} onOpenChange={setCreating} />
    </>
  );
}
