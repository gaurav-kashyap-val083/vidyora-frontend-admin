import type { ColumnDef } from '@tanstack/react-table';
import { useMemo, useState } from 'react';

import { DataTable } from '@/components/data/DataTable';
import { tableError } from '@/components/data/tableError';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatDateTime } from '@/lib/admin/format';
import { useUserPurchases, type UserPurchase } from '@/lib/api/endpoints/adminUsers';
import { formatMoney } from '@/lib/utils/money';

const PAGE_SIZE = 20;

export function UserPurchasesTab({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const query = useUserPurchases(userId, page, PAGE_SIZE);

  const columns = useMemo<ColumnDef<UserPurchase>[]>(
    () => [
      {
        id: 'number',
        header: 'Order',
        cell: ({ row }) => <span className="font-mono text-[13px]">{row.original.number}</span>,
      },
      {
        id: 'items',
        header: 'Items',
        cell: ({ row }) =>
          row.original.items.length ? (
            <ul className="space-y-0.5">
              {row.original.items.map((item, index) => (
                <li key={`${item}-${index}`}>{item}</li>
              ))}
            </ul>
          ) : (
            '—'
          ),
      },
      {
        id: 'total',
        header: 'Total',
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
        id: 'when',
        header: 'Paid / created',
        cell: ({ row }) => formatDateTime(row.original.paid_at ?? row.original.created_at),
      },
    ],
    [],
  );

  return (
    <DataTable
      caption="Purchases"
      data={query.data?.items ?? []}
      columns={columns}
      getRowId={(purchase) => purchase.id}
      isLoading={query.isPending}
      error={tableError(query.error, () => void query.refetch(), "Couldn't load purchases")}
      pagination={{
        page,
        pageSize: PAGE_SIZE,
        total: query.data?.total ?? 0,
        onPageChange: setPage,
      }}
      enableColumnVisibility={false}
      emptyState={
        <EmptyState
          headingLevel="h3"
          title="No purchases yet"
          description="Orders this user places will appear here."
        />
      }
    />
  );
}
