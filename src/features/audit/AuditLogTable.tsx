import { ScrollText } from 'lucide-react';

import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import type { AuditLog } from '@/lib/api/endpoints/adminPanel';
import { formatDateTime } from '@/lib/utils/format';

export function AuditLogTable({
  logs,
  dense,
  visibleCols,
}: {
  logs: AuditLog[];
  dense: boolean;
  visibleCols: Record<string, boolean>;
}) {
  const activeColCount =
    1 +
    (visibleCols.actor ? 1 : 0) +
    (visibleCols.action ? 1 : 0) +
    (visibleCols.target ? 1 : 0) +
    (visibleCols.ip ? 1 : 0) +
    (visibleCols.details ? 1 : 0);

  return (
    <Table dense={dense}>
      <TableHeader>
        <TableRow>
          <TableHead>Time</TableHead>
          {visibleCols.actor ? <TableHead>Actor</TableHead> : null}
          {visibleCols.action ? <TableHead>Action</TableHead> : null}
          {visibleCols.target ? <TableHead>Target</TableHead> : null}
          {visibleCols.ip ? <TableHead>IP</TableHead> : null}
          {visibleCols.details ? <TableHead>Details</TableHead> : null}
        </TableRow>
      </TableHeader>
      <TableBody>
        {logs.length === 0 ? (
          <TableEmpty
            colSpan={activeColCount}
            icon={<ScrollText className="h-6 w-6" />}
            title="No entries match these filters"
            description="Widen the date range or clear the filters."
          />
        ) : null}
        {logs.map((log) => (
          <TableRow key={log.id}>
            <TableCell className="whitespace-nowrap text-fg-muted">
              {formatDateTime(log.occurred_at)}
            </TableCell>
            {visibleCols.actor ? (
              <TableCell className="font-mono text-xs text-fg-muted">
                {log.actor_id ?? 'System'}
              </TableCell>
            ) : null}
            {visibleCols.action ? (
              <TableCell className="font-medium text-fg">{log.action}</TableCell>
            ) : null}
            {visibleCols.target ? (
              <TableCell>
                <div className="text-fg">{log.target_type}</div>
                <div className="font-mono text-xs text-fg-muted">{log.target_id ?? '—'}</div>
              </TableCell>
            ) : null}
            {visibleCols.ip ? (
              <TableCell className="font-mono text-xs text-fg-muted">
                {log.actor_ip ?? '—'}
              </TableCell>
            ) : null}
            {visibleCols.details ? (
              <TableCell>
                {log.before || log.after ? (
                  <details>
                    <summary className="cursor-pointer text-xs font-medium text-primary">
                      View changes
                    </summary>
                    <pre className="mt-2 max-w-md overflow-x-auto rounded-lg bg-surface-2 p-2 text-xs text-fg-muted">
                      {JSON.stringify({ before: log.before, after: log.after }, null, 2)}
                    </pre>
                  </details>
                ) : (
                  <span className="text-fg-muted">—</span>
                )}
              </TableCell>
            ) : null}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
