import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Flag, Video } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { PageHeader } from '@/components/layout/PageHeader';
import { PaginationBar } from '@/components/layout/PaginationBar';
import { StatusBadge } from '@/components/layout/StatusBadge';
import { TableToolbar, type ColumnToggle } from '@/components/layout/TableToolbar';
import { UnderlineTabs } from '@/components/layout/UnderlineTabs';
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
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { CaseActionDialog } from '@/features/moderation/CaseActionDialog';
import { adminPanelApi, type ModerationCase } from '@/lib/api/endpoints/adminPanel';
import { hasStaffPermission } from '@/lib/auth/permissions';
import { cn } from '@/lib/utils/cn';
import { formatDateTime, getErrorMessage } from '@/lib/utils/format';

const PAGE_SIZE = 20;

const SELECT_CLASS =
  'h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

type MainTab = 'queue' | 'videos';
type QueueStatus = 'open' | 'in_review' | 'resolved' | '';

function CaseRow({
  item,
  selectedRow,
  canWrite,
  claiming,
  visibleCols,
  onSelect,
  onClaim,
  onResolve,
}: {
  item: ModerationCase;
  selectedRow: boolean;
  canWrite: boolean;
  claiming: boolean;
  visibleCols: Record<string, boolean>;
  onSelect: () => void;
  onClaim: () => void;
  onResolve: () => void;
}) {
  return (
    <TableRow
      data-state={selectedRow ? 'selected' : undefined}
      onClick={onSelect}
      className="cursor-pointer"
    >
      <TableCell>
        <div className="font-medium capitalize text-fg">{item.target_type}</div>
        <div className="font-mono text-xs text-fg-muted">{item.target_id}</div>
      </TableCell>
      {visibleCols.reports ? (
        <TableCell className="text-fg-muted">{item.report_count}</TableCell>
      ) : null}
      {visibleCols.severity ? (
        <TableCell className="font-medium text-fg">{item.severity}</TableCell>
      ) : null}
      {visibleCols.status ? (
        <TableCell>
          <StatusBadge status={item.status} />
        </TableCell>
      ) : null}
      {visibleCols.age ? (
        <TableCell className="whitespace-nowrap text-fg-muted">
          {formatDateTime(item.created_at)}
        </TableCell>
      ) : null}
      <TableCell className="space-x-2 whitespace-nowrap text-right">
        {canWrite && item.status === 'open' ? (
          <Button
            size="sm"
            variant="secondary"
            disabled={claiming}
            onClick={(event) => {
              event.stopPropagation();
              onClaim();
            }}
          >
            Claim
          </Button>
        ) : null}
        {canWrite && item.status !== 'resolved' ? (
          <Button
            size="sm"
            onClick={(event) => {
              event.stopPropagation();
              onResolve();
            }}
          >
            Take action
          </Button>
        ) : null}
      </TableCell>
    </TableRow>
  );
}

export function ModerationPage() {
  const { data: me } = useAdminMe();
  const queryClient = useQueryClient();
  const [mainTab, setMainTab] = useState<MainTab>('queue');
  const [status, setStatus] = useState<QueueStatus>('open');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [targetFilter, setTargetFilter] = useState('all');
  const [dense, setDense] = useState(false);
  const [visibleCols, setVisibleCols] = useState<Record<string, boolean>>({
    reports: true,
    severity: true,
    status: true,
    age: true,
  });
  const [page, setPage] = useState(1);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [selected, setSelected] = useState<ModerationCase | null>(null);

  const cases = useQuery({
    queryKey: ['admin', 'moderation', status, page],
    queryFn: ({ signal }) =>
      adminPanelApi.listModerationCases({ status, page, page_size: PAGE_SIZE }, signal),
    placeholderData: keepPreviousData,
  });

  const claim = useMutation({
    mutationFn: (caseId: string) => adminPanelApi.claimCase(caseId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin', 'moderation'] }),
  });

  const filteredItems = useMemo(() => {
    const items = cases.data?.items ?? [];
    return items.filter((item) => {
      if (targetFilter !== 'all' && item.target_type !== targetFilter) return false;
      if (severityFilter === 'high' && item.severity < 4) return false;
      if (severityFilter === 'medium' && (item.severity < 2 || item.severity >= 4)) return false;
      if (severityFilter === 'low' && item.severity >= 2) return false;
      return true;
    });
  }, [cases.data?.items, targetFilter, severityFilter]);

  const canWrite = hasStaffPermission(me, 'moderation.write');

  useEffect(() => {
    if (mainTab !== 'queue' || selected || filteredItems.length === 0) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const key = event.key.toLowerCase();
      if (key === 'j') {
        setFocusedIndex((prev) => Math.min(filteredItems.length - 1, prev + 1));
      } else if (key === 'k') {
        setFocusedIndex((prev) => Math.max(0, prev - 1));
      } else if ((key === 'd' || key === 'r') && canWrite) {
        const target = filteredItems[focusedIndex];
        if (target && target.status !== 'resolved') {
          setSelected(target);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mainTab, selected, filteredItems, focusedIndex, canWrite]);

  const columns: ColumnToggle[] = [
    { key: 'reports', label: 'Reports', visible: visibleCols.reports },
    { key: 'severity', label: 'Severity', visible: visibleCols.severity },
    { key: 'status', label: 'Status', visible: visibleCols.status },
    { key: 'age', label: 'Age', visible: visibleCols.age },
  ];

  const error = getErrorMessage(cases.error ?? claim.error);
  const openCount = status === 'open' ? (cases.data?.meta.total ?? 0) : undefined;
  const statusPills: { id: QueueStatus; label: string }[] = [
    { id: 'open', label: openCount !== undefined ? `Open (${openCount})` : 'Open' },
    { id: 'in_review', label: 'In review' },
    { id: 'resolved', label: 'Resolved' },
    { id: '', label: 'All' },
  ];

  const activeColCount =
    2 +
    (visibleCols.reports ? 1 : 0) +
    (visibleCols.severity ? 1 : 0) +
    (visibleCols.status ? 1 : 0) +
    (visibleCols.age ? 1 : 0);

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb="Moderation"
        title="Moderation"
        description="Review reported content and act on videos directly. Every action needs a reason."
      />

      <UnderlineTabs
        value={mainTab}
        onChange={setMainTab}
        tabs={[
          { id: 'queue', label: 'Case queue' },
          { id: 'videos', label: 'Videos' },
        ]}
      />

      {mainTab === 'queue' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {statusPills.map((pill) => {
              const active = pill.id === status;
              return (
                <button
                  key={pill.id || 'all'}
                  type="button"
                  onClick={() => {
                    setStatus(pill.id);
                    setPage(1);
                    setFocusedIndex(0);
                  }}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                    active
                      ? 'border border-primary/30 bg-primary-soft text-primary'
                      : 'text-fg-muted hover:bg-surface-2 hover:text-fg',
                  )}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <TableToolbar
            dense={dense}
            onToggleDense={() => setDense((prev) => !prev)}
            columns={columns}
            onToggleColumn={(key) => setVisibleCols((prev) => ({ ...prev, [key]: !prev[key] }))}
          >
            <div className="space-y-1">
              <label
                htmlFor="mod-severity-filter"
                className="block text-[11px] font-medium text-fg-muted"
              >
                Severity
              </label>
              <select
                id="mod-severity-filter"
                value={severityFilter}
                onChange={(event) => setSeverityFilter(event.target.value)}
                className={SELECT_CLASS}
              >
                <option value="all">All</option>
                <option value="high">High (4+)</option>
                <option value="medium">Medium (2–3)</option>
                <option value="low">Low (0–1)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="mod-target-filter"
                className="block text-[11px] font-medium text-fg-muted"
              >
                Target
              </label>
              <select
                id="mod-target-filter"
                value={targetFilter}
                onChange={(event) => setTargetFilter(event.target.value)}
                className={SELECT_CLASS}
              >
                <option value="all">All</option>
                <option value="video">Video</option>
                <option value="channel">Channel</option>
                <option value="comment">Comment</option>
                <option value="user">User</option>
              </select>
            </div>

            <p className="pb-1.5 text-xs text-fg-muted">
              Shortcuts: J / K next and previous, D dismiss, R remove
            </p>
          </TableToolbar>

          {error ? <Alert variant="error">{error}</Alert> : null}
          {cases.isPending ? <p className="text-sm text-fg-muted">Loading cases...</p> : null}
          {cases.data ? (
            <Table dense={dense}>
              <TableHeader>
                <TableRow>
                  <TableHead>Target</TableHead>
                  {visibleCols.reports ? <TableHead>Reports</TableHead> : null}
                  {visibleCols.severity ? <TableHead>Severity</TableHead> : null}
                  {visibleCols.status ? <TableHead>Status</TableHead> : null}
                  {visibleCols.age ? <TableHead>Age</TableHead> : null}
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.length === 0 ? (
                  <TableEmpty
                    colSpan={activeColCount}
                    icon={<Flag className="h-6 w-6" />}
                    title="The queue is clear"
                    description="No cases match this view. New reports will show up here."
                  />
                ) : null}
                {filteredItems.map((item, idx) => (
                  <CaseRow
                    key={item.id}
                    item={item}
                    selectedRow={idx === focusedIndex}
                    canWrite={canWrite}
                    claiming={claim.isPending}
                    visibleCols={visibleCols}
                    onSelect={() => setFocusedIndex(idx)}
                    onClaim={() => claim.mutate(item.id)}
                    onResolve={() => setSelected(item)}
                  />
                ))}
              </TableBody>
            </Table>
          ) : null}

          <PaginationBar meta={cases.data?.meta} onPageChange={setPage} alwaysShow />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-line bg-surface px-6 py-14 text-center shadow-xs">
          <Video className="mb-3 h-7 w-7 text-fg-muted" aria-hidden="true" />
          <p className="text-sm font-semibold text-fg">Direct video moderation is not connected</p>
          <p className="mt-1 max-w-md text-xs text-fg-muted">
            The backend currently exposes reported content through the Case queue endpoint. Switch
            back to Case queue to review reported videos.
          </p>
        </div>
      )}

      {selected ? (
        <CaseActionDialog moderationCase={selected} onClose={() => setSelected(null)} />
      ) : null}
    </div>
  );
}
