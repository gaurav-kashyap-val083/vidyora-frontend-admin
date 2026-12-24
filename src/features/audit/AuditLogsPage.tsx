import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { PageHeader } from '@/components/layout/PageHeader';
import { PaginationBar } from '@/components/layout/PaginationBar';
import { Alert } from '@/components/ui/Alert';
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
import { adminPanelApi, type AuditLog } from '@/lib/api/endpoints/adminPanel';
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { formatDateTime, getErrorMessage } from '@/lib/utils/format';

const PAGE_SIZE = 20;

function AuditRow({ log }: { log: AuditLog }) {
  return (
    <TableRow>
      <TableCell className="whitespace-nowrap">{formatDateTime(log.occurred_at)}</TableCell>
      <TableCell className="font-medium">{log.action}</TableCell>
      <TableCell>
        <div>{log.target_type}</div>
        <div className="text-xs text-fg-muted">{log.target_id ?? '—'}</div>
      </TableCell>
      <TableCell className="text-xs">{log.actor_id ?? 'System'}</TableCell>
      <TableCell>
        {log.before || log.after ? (
          <details>
            <summary className="cursor-pointer text-xs text-primary">View changes</summary>
            <pre className="mt-2 max-w-md overflow-x-auto text-xs text-fg-muted">
              {JSON.stringify({ before: log.before, after: log.after }, null, 2)}
            </pre>
          </details>
        ) : (
          '—'
        )}
      </TableCell>
    </TableRow>
  );
}

export function AuditLogsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search.trim());
  const logs = useQuery({
    queryKey: ['admin', 'audit-logs', q, page],
    queryFn: ({ signal }) => adminPanelApi.listAuditLogs({ q, page, page_size: PAGE_SIZE }, signal),
    placeholderData: keepPreviousData,
  });
  const error = getErrorMessage(logs.error);

  return (
    <div className="space-y-6">
      <PageHeader
        screen="S-42"
        title="Audit logs"
        description="Staff actions across the platform, newest first."
      />
      <Input
        label="Search audit logs"
        type="search"
        placeholder="Action, target type, or target ID"
        containerClassName="max-w-md"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
          setPage(1);
        }}
      />
      {error ? <Alert variant="error">{error}</Alert> : null}
      {logs.isPending ? <p className="text-sm text-fg-muted">Loading audit logs...</p> : null}
      {logs.data ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>When</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Changes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.data.items.length === 0 ? <TableEmpty colSpan={5} title="No entries" /> : null}
            {logs.data.items.map((log) => (
              <AuditRow key={log.id} log={log} />
            ))}
          </TableBody>
        </Table>
      ) : null}
      <PaginationBar meta={logs.data?.meta} onPageChange={setPage} />
    </div>
  );
}
