import type { ColumnDef } from '@tanstack/react-table';
import { useMemo, useState } from 'react';

import { DataTable } from '@/components/data/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { describeApiError } from '@/features/finance/apiError';
import { formatDateTime } from '@/features/finance/formatDate';
import {
  useCouponRedemptions,
  type Coupon,
  type CouponRedemption,
} from '@/lib/api/endpoints/coupons';
import { formatMoney } from '@/lib/utils/money';

const PAGE_SIZE = 20;

export function CouponRedemptions({ coupon }: { coupon: Coupon }) {
  const [page, setPage] = useState(1);
  const redemptions = useCouponRedemptions(coupon.id, page, PAGE_SIZE);

  const columns = useMemo<ColumnDef<CouponRedemption>[]>(
    () => [
      { id: 'user', header: 'Buyer', cell: ({ row }) => row.original.user_email },
      {
        id: 'order',
        header: 'Order',
        cell: ({ row }) => (
          <span className="font-mono text-[13px]">{row.original.order_number}</span>
        ),
      },
      {
        id: 'discount',
        header: 'Discount',
        cell: ({ row }) => (
          <span className="tabular-nums">
            {formatMoney(row.original.discount_minor, row.original.currency)}
          </span>
        ),
      },
      {
        id: 'currency',
        header: 'Currency',
        cell: ({ row }) => row.original.currency,
      },
      {
        id: 'when',
        header: 'Redeemed',
        cell: ({ row }) => formatDateTime(row.original.created_at),
      },
    ],
    [],
  );

  const failure = redemptions.isError ? describeApiError(redemptions.error) : null;

  return (
    <DataTable
      caption={`Redemptions of ${coupon.code}`}
      data={redemptions.data?.items ?? []}
      columns={columns}
      getRowId={(redemption) => redemption.id}
      isLoading={redemptions.isLoading}
      loadingRows={4}
      enableColumnVisibility={false}
      scrollClassName="max-h-96"
      error={
        failure
          ? {
              title: 'Couldn’t load redemptions',
              description: failure.message,
              onRetry: () => void redemptions.refetch(),
              requestId: failure.requestId,
            }
          : null
      }
      pagination={{
        page,
        pageSize: PAGE_SIZE,
        total: redemptions.data?.total ?? 0,
        onPageChange: setPage,
      }}
      emptyState={
        <EmptyState
          headingLevel="h3"
          title="No redemptions yet"
          description="Redemptions appear here when a buyer uses this code."
          className="py-10"
        />
      }
    />
  );
}
