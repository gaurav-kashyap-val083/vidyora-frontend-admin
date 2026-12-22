import type { ColumnDef } from '@tanstack/react-table';
import { Download, Users as UsersIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { FilterBar } from '@/components/data/FilterBar';
import { FilterSelect } from '@/components/data/FilterSelect';
import { DataTable } from '@/components/data/DataTable';
import { tableError } from '@/components/data/tableError';
import { PageHeader } from '@/components/layout/PageHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { SearchInput } from '@/components/ui/SearchInput';
import { StatusPill } from '@/components/ui/StatusPill';
import { adminToast } from '@/components/ui/adminToast';
import { formatDate, titleCase } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import {
  exportUsersCsv,
  useAdminUsers,
  type AdminUserRow,
  type UserFilters,
} from '@/lib/api/endpoints/adminUsers';
import { useUrlFilters } from '@/lib/hooks/useUrlFilters';
import { RoleGate } from '@/lib/roles';

import { UserActions } from './UserActions';

const FILTER_KEYS = ['q', 'role', 'status', 'plan', 'page'] as const;
const PAGE_SIZE = 25;

const USER_STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'banned', label: 'Banned' },
  { value: 'pending_deletion', label: 'Pending deletion' },
];
const ROLE_OPTIONS = ['learner', 'creator', 'support', 'moderator', 'finance', 'super_admin'].map(
  (value) => ({ value, label: titleCase(value) }),
);

function roleSummary(row: AdminUserRow): string {
  const roles = [...row.admin_roles];
  if (row.is_creator) roles.push('creator');
  return roles.length > 0 ? roles.map(titleCase).join(', ') : 'Learner';
}

export function UsersPage() {
  const navigate = useNavigate();
  const { values, set, reset, page } = useUrlFilters(FILTER_KEYS);
  const filters: UserFilters = {
    q: values.q || undefined,
    role: (values.role || undefined) as UserFilters['role'],
    status: (values.status || undefined) as UserFilters['status'],
    plan: values.plan || undefined,
    page,
    page_size: PAGE_SIZE,
  };
  const query = useAdminUsers(filters);
  const activeCount = [values.q, values.role, values.status, values.plan].filter(Boolean).length;

  const [exportOpen, setExportOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string>();

  const runExport = async (reason: string) => {
    setExporting(true);
    setExportError(undefined);
    try {
      const blob = await exportUsersCsv(
        { q: filters.q, role: filters.role, status: filters.status, plan: filters.plan },
        reason,
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `vidyora-users-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      setExportOpen(false);
      adminToast.success('Export ready', 'The download was recorded in the audit log.');
    } catch (error) {
      setExportError(adminErrorMessage(error, "We couldn't create the export."));
    } finally {
      setExporting(false);
    }
  };

  const columns = useMemo<ColumnDef<AdminUserRow>[]>(
    () => [
      {
        id: 'user',
        header: 'User',
        cell: ({ row }) => (
          <div className="flex min-w-0 items-center gap-2">
            <Avatar alt={row.original.display_name} name={row.original.display_name} size="sm" />
            <div className="min-w-0">
              <p className="truncate font-medium text-fg">{row.original.display_name}</p>
              <p className="truncate text-xs text-fg-muted">@{row.original.handle}</p>
            </div>
          </div>
        ),
      },
      { id: 'email', header: 'Email', accessorKey: 'email' },
      { id: 'role', header: 'Role', cell: ({ row }) => roleSummary(row.original) },
      {
        id: 'plan',
        header: 'Plan',
        cell: ({ row }) =>
          row.original.plan_keys.length ? row.original.plan_keys.join(', ') : '—',
      },
      { id: 'joined', header: 'Joined', cell: ({ row }) => formatDate(row.original.created_at) },
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            <StatusPill status={row.original.status} />
            {row.original.email_verified ? null : <StatusPill status="unverified" />}
          </div>
        ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        enableHiding: false,
        cell: ({ row }) => <UserActions user={row.original} />,
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Find and manage any user. Search by name, email, handle or id."
        actions={
          <RoleGate minRole="super_admin" allow={['super_admin']}>
            <Button variant="secondary" onClick={() => setExportOpen(true)}>
              <Download aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              Export CSV
            </Button>
          </RoleGate>
        }
      />
      <DataTable
        caption="Users"
        data={query.data?.items ?? []}
        columns={columns}
        getRowId={(row) => row.id}
        isLoading={query.isPending}
        error={tableError(query.error, () => void query.refetch(), "Couldn't load users")}
        onRowActivate={(row) => navigate(`/users/${row.id}`)}
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: query.data?.total ?? 0,
          onPageChange: (next) => set({ page: String(next) }),
        }}
        emptyState={
          <EmptyState
            headingLevel="h3"
            icon={<UsersIcon className="h-6 w-6" strokeWidth={1.75} />}
            title="No users match these filters"
            description="Try a different name, email or handle, or clear the filters."
            action={activeCount > 0 ? { label: 'Clear filters', onClick: reset } : undefined}
          />
        }
        toolbar={
          <FilterBar label="Filter users" activeCount={activeCount} onReset={reset}>
            <SearchInput
              label="Search users"
              placeholder="Name, email, handle or id"
              defaultValue={values.q}
              onSearch={(q) => set({ q })}
              className="w-64"
            />
            <FilterSelect
              label="Role"
              value={values.role}
              onChange={(role) => set({ role })}
              options={ROLE_OPTIONS}
            />
            <FilterSelect
              label="Status"
              value={values.status}
              onChange={(status) => set({ status })}
              options={USER_STATUS_OPTIONS}
            />
            <Input
              key={values.plan}
              label="Plan"
              placeholder="e.g. pro"
              defaultValue={values.plan}
              onBlur={(event) => set({ plan: event.target.value.trim().toLowerCase() })}
              onKeyDown={(event) => {
                if (event.key === 'Enter')
                  set({ plan: event.currentTarget.value.trim().toLowerCase() });
              }}
              containerClassName="w-32"
            />
          </FilterBar>
        }
      />
      <ConfirmDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        title="Export users to CSV?"
        description={`Exports every user matching the current filters (${query.data?.total ?? 0} now). Personal data leaves the platform, so the export is logged with your reason.`}
        confirmLabel="Export CSV"
        variant="primary"
        reasonLabel="Reason for export (first 200 characters are saved)"
        loading={exporting}
        errorMessage={exportError}
        onConfirm={({ reason }) => runExport(reason)}
      />
    </div>
  );
}
