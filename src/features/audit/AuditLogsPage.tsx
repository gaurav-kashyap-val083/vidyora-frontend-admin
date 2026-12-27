import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ScrollText } from 'lucide-react';
import { useMemo, useState } from 'react';

import { PageHeader } from '@/components/layout/PageHeader';
import { PaginationBar } from '@/components/layout/PaginationBar';
import { TableToolbar, type ColumnToggle } from '@/components/layout/TableToolbar';
import { Alert } from '@/components/ui/Alert';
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

const FIELD_CLASS =
  'h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-fg placeholder:text-fg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function AuditRow({ log, visibleCols }: { log: AuditLog; visibleCols: Record<string, boolean> }) {
  return (
    <TableRow>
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
  );
}

export function AuditLogsPage() {
  const [actorFilter, setActorFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [targetTypeFilter, setTargetTypeFilter] = useState('');
  const [targetIdFilter, setTargetIdFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [dense, setDense] = useState(false);
  const [visibleCols, setVisibleCols] = useState<Record<string, boolean>>({
    actor: true,
    action: true,
    target: true,
    details: true,
  });
  const [page, setPage] = useState(1);

  const serverQuery = useDebouncedValue(
    actionFilter.trim() || targetTypeFilter.trim() || targetIdFilter.trim() || actorFilter.trim(),
  );

  const logs = useQuery({
    queryKey: ['admin', 'audit-logs', serverQuery, page],
    queryFn: ({ signal }) =>
      adminPanelApi.listAuditLogs({ q: serverQuery, page, page_size: PAGE_SIZE }, signal),
    placeholderData: keepPreviousData,
  });

  const filteredLogs = useMemo(() => {
    const items = logs.data?.items ?? [];
    const actorNeedle = actorFilter.trim().toLowerCase();
    const actionNeedle = actionFilter.trim().toLowerCase();
    const targetTypeNeedle = targetTypeFilter.trim().toLowerCase();
    const targetIdNeedle = targetIdFilter.trim().toLowerCase();
    const fromTime = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : null;
    const toTime = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : null;

    return items.filter((log) => {
      if (actorNeedle && !(log.actor_id ?? '').toLowerCase().includes(actorNeedle)) return false;
      if (actionNeedle && !log.action.toLowerCase().includes(actionNeedle)) return false;
      if (targetTypeNeedle && !log.target_type.toLowerCase().includes(targetTypeNeedle))
        return false;
      if (targetIdNeedle && !(log.target_id ?? '').toLowerCase().includes(targetIdNeedle))
        return false;
      if (fromTime !== null || toTime !== null) {
        const ts = new Date(log.occurred_at).getTime();
        if (fromTime !== null && ts < fromTime) return false;
        if (toTime !== null && ts > toTime) return false;
      }
      return true;
    });
  }, [
    logs.data?.items,
    actorFilter,
    actionFilter,
    targetTypeFilter,
    targetIdFilter,
    fromDate,
    toDate,
  ]);

  const columns: ColumnToggle[] = [
    { key: 'actor', label: 'Actor', visible: visibleCols.actor },
    { key: 'action', label: 'Action', visible: visibleCols.action },
    { key: 'target', label: 'Target', visible: visibleCols.target },
    { key: 'details', label: 'Details', visible: visibleCols.details },
  ];

  const activeColCount =
    1 +
    (visibleCols.actor ? 1 : 0) +
    (visibleCols.action ? 1 : 0) +
    (visibleCols.target ? 1 : 0) +
    (visibleCols.details ? 1 : 0);

  const error = getErrorMessage(logs.error);

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb="Audit log"
        title="Audit log"
        description="A permanent record of admin and sensitive actions. Entries can't be edited or deleted."
      />

      <TableToolbar
        dense={dense}
        onToggleDense={() => setDense((prev) => !prev)}
        columns={columns}
        onToggleColumn={(key) => setVisibleCols((prev) => ({ ...prev, [key]: !prev[key] }))}
      >
        <div className="space-y-1">
          <label htmlFor="audit-actor" className="block text-[11px] font-medium text-fg-muted">
            Actor id
          </label>
          <input
            id="audit-actor"
            type="text"
            placeholder="User id"
            value={actorFilter}
            onChange={(event) => {
              setActorFilter(event.target.value);
              setPage(1);
            }}
            className={`${FIELD_CLASS} w-36`}
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="audit-action" className="block text-[11px] font-medium text-fg-muted">
            Action
          </label>
          <input
            id="audit-action"
            type="text"
            placeholder="user.suspend"
            value={actionFilter}
            onChange={(event) => {
              setActionFilter(event.target.value);
              setPage(1);
            }}
            className={`${FIELD_CLASS} w-36`}
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="audit-target-type"
            className="block text-[11px] font-medium text-fg-muted"
          >
            Target type
          </label>
          <input
            id="audit-target-type"
            type="text"
            placeholder="user"
            value={targetTypeFilter}
            onChange={(event) => {
              setTargetTypeFilter(event.target.value);
              setPage(1);
            }}
            className={`${FIELD_CLASS} w-32`}
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="audit-target-id" className="block text-[11px] font-medium text-fg-muted">
            Target id
          </label>
          <input
            id="audit-target-id"
            type="text"
            value={targetIdFilter}
            onChange={(event) => {
              setTargetIdFilter(event.target.value);
              setPage(1);
            }}
            className={`${FIELD_CLASS} w-36`}
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="audit-from" className="block text-[11px] font-medium text-fg-muted">
            From
          </label>
          <input
            id="audit-from"
            type="date"
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
            className={FIELD_CLASS}
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="audit-to" className="block text-[11px] font-medium text-fg-muted">
            To
          </label>
          <input
            id="audit-to"
            type="date"
            value={toDate}
            onChange={(event) => setToDate(event.target.value)}
            className={FIELD_CLASS}
          />
        </div>
      </TableToolbar>

      {error ? <Alert variant="error">{error}</Alert> : null}
      {logs.isPending ? <p className="text-sm text-fg-muted">Loading audit logs...</p> : null}
      {logs.data ? (
        <Table dense={dense}>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              {visibleCols.actor ? <TableHead>Actor</TableHead> : null}
              {visibleCols.action ? <TableHead>Action</TableHead> : null}
              {visibleCols.target ? <TableHead>Target</TableHead> : null}
              {visibleCols.details ? <TableHead>Details</TableHead> : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLogs.length === 0 ? (
              <TableEmpty
                colSpan={activeColCount}
                icon={<ScrollText className="h-6 w-6" />}
                title="No entries match these filters"
                description="Widen the date range or clear the filters."
              />
            ) : null}
            {filteredLogs.map((log) => (
              <AuditRow key={log.id} log={log} visibleCols={visibleCols} />
            ))}
          </TableBody>
        </Table>
      ) : null}

      <PaginationBar meta={logs.data?.meta} onPageChange={setPage} alwaysShow />
    </div>
  );
}
