import type { ColumnDef } from '@tanstack/react-table';
import { Pencil, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';

import { DataTable } from '@/components/data/DataTable';
import { FilterBar } from '@/components/data/FilterBar';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { StatusPill } from '@/components/ui/StatusPill';
import { describeApiError } from '@/features/finance/apiError';
import { formatDate } from '@/features/finance/formatDate';
import { useAdminCoupons, type Coupon, type CouponFilters } from '@/lib/api/endpoints/coupons';
import { useAdminPlans } from '@/lib/api/endpoints/plans';

import { CouponCreateDialog } from './CouponCreateDialog';
import { CouponDetailSheet } from './CouponDetailSheet';
import { CouponEditDialog } from './CouponEditDialog';
import { couponState, describeAppliesTo, describeDiscount } from './couponDisplay';

const PAGE_SIZE = 25;
const STATE_LABEL = {
  active: 'Active',
  inactive: 'Inactive',
  expired: 'Expired',
  scheduled: 'Scheduled',
  used_up: 'Fully redeemed',
} as const;
const STATUS_OPTIONS = [
  { value: 'all', label: 'All coupons' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

/** S-40 Coupons. Route /coupons, finance and super admin. */
export function CouponsPage() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<Coupon | null>(null);
  const [editing, setEditing] = useState<Coupon | null>(null);

  const filters: CouponFilters = {
    q: q || undefined,
    is_active: status === 'all' ? undefined : status === 'active',
    page,
    page_size: PAGE_SIZE,
  };
  const coupons = useAdminCoupons(filters);
  const plans = useAdminPlans();
  const planNames = useMemo(
    () => new Map((plans.data ?? []).map((plan) => [plan.id, plan.name])),
    [plans.data],
  );
  const filtered = q !== '' || status !== 'all';

  const columns = useMemo<ColumnDef<Coupon>[]>(
    () => [
      {
        id: 'code',
        header: 'Code',
        cell: ({ row }) => (
          <span className="font-mono text-[13px] font-medium">{row.original.code}</span>
        ),
      },
      { id: 'discount', header: 'Discount', cell: ({ row }) => describeDiscount(row.original) },
      {
        id: 'applies',
        header: 'Applies to',
        cell: ({ row }) => (
          <span className="block max-w-56 truncate">
            {describeAppliesTo(row.original, planNames)}
          </span>
        ),
      },
      {
        id: 'used',
        header: 'Used',
        cell: ({ row }) => (
          <span className="tabular-nums">
            {row.original.redemption_count}
            {row.original.max_redemptions ? ` / ${row.original.max_redemptions}` : ''}
          </span>
        ),
      },
      {
        id: 'valid',
        header: 'Valid until',
        cell: ({ row }) =>
          row.original.valid_to ? formatDate(row.original.valid_to) : 'No end date',
      },
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const state = couponState(row.original);
          return <StatusPill status={state} label={STATE_LABEL[state]} />;
        },
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        enableHiding: false,
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="secondary"
            aria-label={`Edit coupon ${row.original.code}`}
            onClick={(event) => {
              event.stopPropagation();
              setEditing(row.original);
            }}
          >
            <Pencil aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            Edit
          </Button>
        ),
      },
    ],
    [planNames],
  );

  const failure = coupons.isError ? describeApiError(coupons.error) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coupons"
        description="Create and track discount codes."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            New coupon
          </Button>
        }
      />
      <DataTable
        caption="Coupons"
        data={coupons.data?.items ?? []}
        columns={columns}
        getRowId={(coupon) => coupon.id}
        isLoading={coupons.isLoading}
        error={
          failure
            ? {
                title: 'Couldn’t load coupons',
                description: failure.message,
                onRetry: () => void coupons.refetch(),
                requestId: failure.requestId,
              }
            : null
        }
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: coupons.data?.total ?? 0,
          onPageChange: setPage,
        }}
        enableColumnVisibility={false}
        onRowActivate={setSelected}
        emptyState={
          <EmptyState
            headingLevel="h3"
            title={filtered ? 'No coupons match these filters' : 'No coupons yet'}
            description={
              filtered
                ? 'Try a different code or clear the filters.'
                : 'Create a discount code to run a launch offer or a partner deal.'
            }
            action={
              filtered
                ? {
                    label: 'Clear filters',
                    onClick: () => {
                      setQ('');
                      setStatus('all');
                      setPage(1);
                    },
                  }
                : { label: 'New coupon', onClick: () => setCreating(true) }
            }
          />
        }
        toolbar={
          <FilterBar label="Filter coupons">
            <SearchInput
              label="Search coupons"
              placeholder="Search by code"
              onSearch={(next) => {
                setQ(next);
                setPage(1);
              }}
            />
            <Select
              label="Status"
              value={status}
              onValueChange={(next) => {
                setStatus(next);
                setPage(1);
              }}
              options={STATUS_OPTIONS}
              className="w-40"
            />
          </FilterBar>
        }
      />

      <CouponCreateDialog open={creating} onOpenChange={setCreating} />
      <CouponDetailSheet
        coupon={selected}
        onClose={() => setSelected(null)}
        onChanged={setSelected}
      />
      {editing ? (
        <CouponEditDialog
          coupon={editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) =>
            setSelected((current) => (current?.id === saved.id ? saved : current))
          }
        />
      ) : null}
    </div>
  );
}
