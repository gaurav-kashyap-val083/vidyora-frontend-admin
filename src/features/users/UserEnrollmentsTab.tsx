import type { ColumnDef } from '@tanstack/react-table';
import { useMemo, useState } from 'react';

import { DataTable } from '@/components/data/DataTable';
import { tableError } from '@/components/data/tableError';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatDateTime, titleCase } from '@/lib/admin/format';
import { useUserEnrollments, type UserEnrollment } from '@/lib/api/endpoints/adminUsers';

const PAGE_SIZE = 20;

export function UserEnrollmentsTab({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const query = useUserEnrollments(userId, page, PAGE_SIZE);

  const columns = useMemo<ColumnDef<UserEnrollment>[]>(
    () => [
      {
        id: 'course',
        header: 'Course',
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="font-medium text-fg">{row.original.course_title}</p>
            <p className="text-xs text-fg-muted">@{row.original.channel_handle}</p>
          </div>
        ),
      },
      {
        id: 'source',
        header: 'Source',
        cell: ({ row }) => titleCase(row.original.source),
      },
      {
        id: 'progress',
        header: 'Progress',
        cell: ({ row }) => (
          <span className="tabular-nums">{Math.round(row.original.progress_percent)}%</span>
        ),
      },
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      {
        id: 'last',
        header: 'Last active',
        cell: ({ row }) => formatDateTime(row.original.last_accessed_at),
      },
      {
        id: 'enrolled',
        header: 'Enrolled',
        cell: ({ row }) => formatDateTime(row.original.created_at),
      },
    ],
    [],
  );

  return (
    <DataTable
      caption="Enrollments"
      data={query.data?.items ?? []}
      columns={columns}
      getRowId={(enrollment) => enrollment.id}
      isLoading={query.isPending}
      error={tableError(query.error, () => void query.refetch(), "Couldn't load enrollments")}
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
          title="No enrollments yet"
          description="Courses this user joins will appear here."
        />
      }
    />
  );
}
