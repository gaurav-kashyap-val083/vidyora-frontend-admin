import type { ColumnDef } from '@tanstack/react-table';
import { useMemo, useState } from 'react';

import { DataTable } from '@/components/data/DataTable';
import { tableError } from '@/components/data/tableError';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDateTime, titleCase } from '@/lib/admin/format';
import { useUserReports, type UserReport } from '@/lib/api/endpoints/adminUsers';

const PAGE_SIZE = 20;

export function UserReportsTab({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const query = useUserReports(userId, page, PAGE_SIZE);

  const columns = useMemo<ColumnDef<UserReport>[]>(
    () => [
      {
        id: 'direction',
        header: 'Direction',
        cell: ({ row }) =>
          row.original.direction === 'filed' ? (
            <Badge variant="info">Filed by this user</Badge>
          ) : (
            <Badge variant="warning">Against this user</Badge>
          ),
      },
      {
        id: 'target',
        header: 'Target',
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="text-fg">{titleCase(row.original.target_type)}</p>
            <p className="font-mono text-[13px] text-fg-muted">
              {row.original.target_id.slice(0, 8)}
            </p>
          </div>
        ),
      },
      { id: 'reason', header: 'Reason', cell: ({ row }) => titleCase(row.original.reason) },
      {
        id: 'case',
        header: 'Case',
        cell: ({ row }) =>
          row.original.case_id ? (
            <span className="font-mono text-[13px]">{row.original.case_id.slice(0, 8)}</span>
          ) : (
            <span className="text-fg-muted">No case</span>
          ),
      },
      {
        id: 'when',
        header: 'Reported',
        cell: ({ row }) => formatDateTime(row.original.created_at),
      },
    ],
    [],
  );

  return (
    <DataTable
      caption="Reports"
      data={query.data?.items ?? []}
      columns={columns}
      getRowId={(report) => report.id}
      isLoading={query.isPending}
      error={tableError(query.error, () => void query.refetch(), "Couldn't load reports")}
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
          title="No reports"
          description="Reports this user filed, or that were filed against them, appear here."
        />
      }
    />
  );
}
