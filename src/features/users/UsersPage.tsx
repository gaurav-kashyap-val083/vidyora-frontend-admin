import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { Download, MoreHorizontal, Search, Users as UsersIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { Avatar } from '@/components/layout/Avatar';
import { PageHeader } from '@/components/layout/PageHeader';
import { PaginationBar } from '@/components/layout/PaginationBar';
import { StatusBadge } from '@/components/layout/StatusBadge';
import { TableToolbar, type ColumnToggle } from '@/components/layout/TableToolbar';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import { adminPanelApi, type AdminUserListItem } from '@/lib/api/endpoints/adminPanel';
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { formatDate, getErrorMessage } from '@/lib/utils/format';

const PAGE_SIZE = 20;

const SELECT_CLASS =
  'h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function saveCsv(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function UsersTable({
  users,
  dense,
  visibleCols,
}: {
  users: AdminUserListItem[];
  dense: boolean;
  visibleCols: Record<string, boolean>;
}) {
  const activeColCount =
    2 +
    (visibleCols.role ? 1 : 0) +
    (visibleCols.plan ? 1 : 0) +
    (visibleCols.joined ? 1 : 0) +
    (visibleCols.status ? 1 : 0) +
    1;

  return (
    <Table dense={dense}>
      <TableHeader>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead>Email</TableHead>
          {visibleCols.role ? <TableHead>Role</TableHead> : null}
          {visibleCols.plan ? <TableHead>Plan</TableHead> : null}
          {visibleCols.joined ? <TableHead>Joined</TableHead> : null}
          {visibleCols.status ? <TableHead>Status</TableHead> : null}
          <TableHead className="w-12 text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.length === 0 ? (
          <TableEmpty
            colSpan={activeColCount}
            icon={<UsersIcon className="h-6 w-6" />}
            title="No users found"
            description="Try adjusting your search or filter criteria."
          />
        ) : null}
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell>
              <div className="flex items-center gap-3">
                <Avatar name={user.display_name} size="sm" />
                <div className="min-w-0">
                  <Link
                    className="block truncate font-medium text-fg transition-colors hover:text-primary"
                    to={`/users/${user.id}`}
                  >
                    {user.display_name}
                  </Link>
                  <div className="truncate text-xs text-fg-muted">@{user.handle}</div>
                </div>
              </div>
            </TableCell>
            <TableCell className="text-fg-muted">{user.email}</TableCell>
            {visibleCols.role ? (
              <TableCell className="text-fg-muted">{user.is_staff ? 'Staff' : 'Member'}</TableCell>
            ) : null}
            {visibleCols.plan ? <TableCell className="text-fg-muted">—</TableCell> : null}
            {visibleCols.joined ? (
              <TableCell className="whitespace-nowrap text-fg-muted">
                {formatDate(user.created_at)}
              </TableCell>
            ) : null}
            {visibleCols.status ? (
              <TableCell>
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={user.status} />
                  {!user.email_verified ? <StatusBadge status="unverified" /> : null}
                </div>
              </TableCell>
            ) : null}
            <TableCell className="text-right">
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    aria-label={`Actions for ${user.display_name}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MoreHorizontal aria-hidden="true" className="h-4 w-4" />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={4}
                    className="z-50 min-w-[150px] rounded-xl border border-line bg-surface p-1 shadow-pop"
                  >
                    <DropdownMenu.Item asChild>
                      <Link
                        to={`/users/${user.id}`}
                        className="flex cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg outline-none hover:bg-surface-2"
                      >
                        View user profile
                      </Link>
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function UsersPage() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'staff' | 'member'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dense, setDense] = useState(false);
  const [visibleCols, setVisibleCols] = useState<Record<string, boolean>>({
    role: true,
    plan: true,
    joined: true,
    status: true,
  });
  const [page, setPage] = useState(1);

  const q = useDebouncedValue(search.trim());
  const usersQuery = useQuery({
    queryKey: ['admin', 'users', 'list', q, page],
    queryFn: ({ signal }) => adminPanelApi.listUsers({ q, page, page_size: PAGE_SIZE }, signal),
    placeholderData: keepPreviousData,
  });

  const exportCsv = useMutation({
    mutationFn: () => adminPanelApi.exportUsersCsv(),
    onSuccess: (csv) => saveCsv('users.csv', csv),
  });

  const filteredUsers = useMemo(() => {
    const items = usersQuery.data?.items ?? [];
    return items.filter((user) => {
      if (roleFilter === 'staff' && !user.is_staff) return false;
      if (roleFilter === 'member' && user.is_staff) return false;
      if (statusFilter !== 'all' && user.status !== statusFilter) return false;
      return true;
    });
  }, [usersQuery.data?.items, roleFilter, statusFilter]);

  const columns: ColumnToggle[] = [
    { key: 'role', label: 'Role', visible: visibleCols.role },
    { key: 'plan', label: 'Plan', visible: visibleCols.plan },
    { key: 'joined', label: 'Joined', visible: visibleCols.joined },
    { key: 'status', label: 'Status', visible: visibleCols.status },
  ];

  const error = getErrorMessage(usersQuery.error);
  const exportError = getErrorMessage(exportCsv.error);

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb="Users"
        title="Users"
        description="Find and manage any user. Search by name, email, handle or id."
        aside={
          <Button
            variant="secondary"
            loading={exportCsv.isPending}
            onClick={() => exportCsv.mutate()}
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            <span>Export CSV</span>
          </Button>
        }
      />

      {exportError ? <Alert variant="error">{exportError}</Alert> : null}

      <TableToolbar
        dense={dense}
        onToggleDense={() => setDense((prev) => !prev)}
        columns={columns}
        onToggleColumn={(key) => setVisibleCols((prev) => ({ ...prev, [key]: !prev[key] }))}
      >
        <div className="min-w-[220px] flex-1">
          <label htmlFor="users-search" className="sr-only">
            Search users
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            />
            <input
              id="users-search"
              type="search"
              placeholder="Name, email, handle or id"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-fg placeholder:text-fg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="users-role-filter"
            className="block text-[11px] font-medium text-fg-muted"
          >
            Role
          </label>
          <select
            id="users-role-filter"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value as 'all' | 'staff' | 'member')}
            className={SELECT_CLASS}
          >
            <option value="all">All</option>
            <option value="staff">Staff</option>
            <option value="member">Member</option>
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="users-status-filter"
            className="block text-[11px] font-medium text-fg-muted"
          >
            Status
          </label>
          <select
            id="users-status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="banned">Banned</option>
          </select>
        </div>
      </TableToolbar>

      {error ? <Alert variant="error">{error}</Alert> : null}
      {usersQuery.isPending ? <p className="text-sm text-fg-muted">Loading users...</p> : null}
      {usersQuery.data ? (
        <UsersTable users={filteredUsers} dense={dense} visibleCols={visibleCols} />
      ) : null}
      <PaginationBar meta={usersQuery.data?.meta} onPageChange={setPage} alwaysShow />
    </div>
  );
}
