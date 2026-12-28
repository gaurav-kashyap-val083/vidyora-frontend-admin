import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { useState } from 'react';

import { PageHeader } from '@/components/layout/PageHeader';
import { PaginationBar } from '@/components/layout/PaginationBar';
import { TableToolbar, type ColumnToggle } from '@/components/layout/TableToolbar';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { AuditLogTable } from '@/features/audit/AuditLogTable';
import { saveCsv } from '@/features/audit/auditCsv';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { getErrorMessage } from '@/lib/utils/format';

const PAGE_SIZE = 20;

const FIELD_CLASS =
  'h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-fg placeholder:text-fg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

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
    ip: true,
    details: true,
  });
  const [page, setPage] = useState(1);

  const actor = useDebouncedValue(actorFilter.trim());
  const action = useDebouncedValue(actionFilter.trim());
  const targetType = useDebouncedValue(targetTypeFilter.trim());
  const targetId = useDebouncedValue(targetIdFilter.trim());
  const filters = {
    actor: actor || undefined,
    action: action || undefined,
    target_type: targetType || undefined,
    target_id: targetId || undefined,
    from: fromDate || undefined,
    to: toDate || undefined,
  };

  const logs = useQuery({
    queryKey: ['admin', 'audit-logs', filters, page],
    queryFn: ({ signal }) =>
      adminPanelApi.listAuditLogs({ ...filters, page, page_size: PAGE_SIZE }, signal),
    placeholderData: keepPreviousData,
  });
  const exportCsv = useMutation({
    mutationFn: () => adminPanelApi.exportAuditLogsCsv(filters),
    onSuccess: (csv) => saveCsv('audit-logs.csv', csv),
  });

  const columns: ColumnToggle[] = [
    { key: 'actor', label: 'Actor', visible: visibleCols.actor },
    { key: 'action', label: 'Action', visible: visibleCols.action },
    { key: 'target', label: 'Target', visible: visibleCols.target },
    { key: 'ip', label: 'IP', visible: visibleCols.ip },
    { key: 'details', label: 'Details', visible: visibleCols.details },
  ];

  const error = getErrorMessage(logs.error);
  const exportError = getErrorMessage(exportCsv.error);

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb="Audit log"
        title="Audit log"
        description="A permanent record of admin and sensitive actions. Entries can't be edited or deleted."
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
            onChange={(event) => {
              setFromDate(event.target.value);
              setPage(1);
            }}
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
            onChange={(event) => {
              setToDate(event.target.value);
              setPage(1);
            }}
            className={FIELD_CLASS}
          />
        </div>
      </TableToolbar>

      {error ? <Alert variant="error">{error}</Alert> : null}
      {logs.isPending ? <p className="text-sm text-fg-muted">Loading audit logs...</p> : null}
      {logs.data ? (
        <AuditLogTable logs={logs.data.items} dense={dense} visibleCols={visibleCols} />
      ) : null}

      <PaginationBar meta={logs.data?.meta} onPageChange={setPage} alwaysShow />
    </div>
  );
}
