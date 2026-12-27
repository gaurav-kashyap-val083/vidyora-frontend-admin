import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { PageHeader } from '@/components/layout/PageHeader';
import { PaginationBar } from '@/components/layout/PaginationBar';
import { StatusBadge } from '@/components/layout/StatusBadge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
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
import { formatDateTime, getErrorMessage } from '@/lib/utils/format';

const PAGE_SIZE = 20;

function saveCsv(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function UsersTable({ users }: { users: AdminUserListItem[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Joined</TableHead>
          <TableHead>Last login</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.length === 0 ? <TableEmpty colSpan={5} title="No users found" /> : null}
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell>
              <Link className="font-medium text-primary hover:underline" to={`/users/${user.id}`}>
                {user.display_name}
              </Link>
              <div className="text-xs text-fg-muted">@{user.handle}</div>
            </TableCell>
            <TableCell>{user.email}</TableCell>
            <TableCell className="space-x-2">
              <StatusBadge status={user.status} />
              {user.is_staff ? <Badge variant="primary">Staff</Badge> : null}
            </TableCell>
            <TableCell>{formatDateTime(user.created_at)}</TableCell>
            <TableCell>{formatDateTime(user.last_login_at)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function UsersPage() {
  const [search, setSearch] = useState('');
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
  const error = getErrorMessage(usersQuery.error);
  const exportError = getErrorMessage(exportCsv.error);

  return (
    <div className="space-y-6">
      <PageHeader
        screen="S-34"
        title="Users"
        description="Search learner and creator accounts by email, handle, or name."
        aside={
          <Button
            variant="secondary"
            loading={exportCsv.isPending}
            onClick={() => exportCsv.mutate()}
          >
            Export CSV
          </Button>
        }
      />
      {exportError ? <Alert variant="error">{exportError}</Alert> : null}
      <Input
        label="Search users"
        type="search"
        placeholder="Email, handle, or name"
        containerClassName="max-w-md"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
          setPage(1);
        }}
      />
      {error ? <Alert variant="error">{error}</Alert> : null}
      {usersQuery.isPending ? <p className="text-sm text-fg-muted">Loading users...</p> : null}
      {usersQuery.data ? <UsersTable users={usersQuery.data.items} /> : null}
      <PaginationBar meta={usersQuery.data?.meta} onPageChange={setPage} />
    </div>
  );
}
