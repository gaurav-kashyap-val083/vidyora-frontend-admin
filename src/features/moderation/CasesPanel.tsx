import type { ColumnDef } from '@tanstack/react-table';
import { formatDistanceToNowStrict, parseISO } from 'date-fns';
import { Flag } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { tableError } from '@/components/data/tableError';
import { DataTable } from '@/components/data/DataTable';
import { FilterBar } from '@/components/data/FilterBar';
import { FilterSelect } from '@/components/data/FilterSelect';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusPill } from '@/components/ui/StatusPill';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { adminToast } from '@/components/ui/adminToast';
import { titleCase } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import {
  useClaimCase,
  useModerationCases,
  type CaseAction,
  type CaseFilters,
  type CaseRow,
} from '@/lib/api/endpoints/adminModeration';
import { useUrlFilters } from '@/lib/hooks/useUrlFilters';

import { CaseActionDialog } from './CaseActionDialog';
import { canActOn, formatReasons } from './caseActions';
import { CaseSheet } from './CaseSheet';

const FILTER_KEYS = ['status', 'severity', 'target_type', 'page', 'case'] as const;
const PAGE_SIZE = 25;
const STATUS_TABS: { value: NonNullable<CaseFilters['status']>; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'in_review', label: 'In review' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'appealed', label: 'Appeals' },
];
const SEVERITY_OPTIONS = [1, 2, 3, 4].map((n) => ({ value: String(n), label: `Severity ${n}` }));
const TARGET_OPTIONS = ['video', 'comment', 'channel', 'user', 'course', 'review'].map((value) => ({
  value,
  label: titleCase(value),
}));

/** Keyboard shortcuts must not fire while typing or while a dialog or menu is open. */
function shortcutsBlocked(event: KeyboardEvent): boolean {
  if (event.metaKey || event.ctrlKey || event.altKey) return true;
  const target = event.target;
  if (target instanceof HTMLElement) {
    if (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      return true;
  }
  return document.querySelector('[role="dialog"], [role="menu"], [role="listbox"]') !== null;
}

export function CasesPanel() {
  const { values, set, page } = useUrlFilters(FILTER_KEYS);
  const status = (values.status || 'open') as NonNullable<CaseFilters['status']>;
  const filters: CaseFilters = {
    status,
    severity: values.severity ? Number(values.severity) : undefined,
    target_type: (values.target_type || undefined) as CaseFilters['target_type'],
    page,
    page_size: PAGE_SIZE,
  };
  const query = useModerationCases(filters);
  const claim = useClaimCase();
  const rows = useMemo(() => query.data?.items ?? [], [query.data]);
  const selected = rows.find((row) => row.id === values.case) ?? null;
  const [pending, setPending] = useState<{ row: CaseRow; action: CaseAction } | null>(null);
  const activeCount = [values.severity, values.target_type].filter(Boolean).length;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (shortcutsBlocked(event) || rows.length === 0) return;
      const index = rows.findIndex((row) => row.id === values.case);
      const key = event.key.toLowerCase();
      if (key === 'j' || key === 'k') {
        event.preventDefault();
        const next = key === 'j' ? Math.min(rows.length - 1, index + 1) : Math.max(0, index - 1);
        set({ case: rows[next === -1 ? 0 : next]?.id, page: String(page) });
      } else if ((key === 'd' || key === 'r') && selected) {
        const action: CaseAction = key === 'd' ? 'dismiss' : 'remove';
        if (canActOn(selected, action)) {
          event.preventDefault();
          setPending({ row: selected, action });
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [rows, values.case, selected, set, page]);

  const doClaim = async (row: CaseRow) => {
    try {
      await claim.mutateAsync(row.id);
      adminToast.success('Case claimed', 'Nobody else can act on it for now.');
    } catch (error) {
      adminToast.error("Couldn't claim this case", adminErrorMessage(error));
    }
  };

  const columns = useMemo<ColumnDef<CaseRow>[]>(
    () => [
      {
        id: 'target',
        header: 'Target',
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="truncate font-medium text-fg">
              {row.original.target_label ?? row.original.target_id}
            </p>
            <p className="text-xs text-fg-muted">{titleCase(row.original.target_type)}</p>
          </div>
        ),
      },
      { id: 'reasons', header: 'Reasons', cell: ({ row }) => formatReasons(row.original.reasons) },
      { id: 'reports', header: 'Reports', accessorKey: 'report_count' },
      { id: 'severity', header: 'Severity', accessorKey: 'severity' },
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      {
        id: 'age',
        header: 'Age',
        cell: ({ row }) => formatDistanceToNowStrict(parseISO(row.original.created_at)),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        enableHiding: false,
        cell: ({ row }) =>
          row.original.status === 'open' && !row.original.assigned_to ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={(event) => {
                event.stopPropagation();
                void doClaim(row.original);
              }}
              aria-label={`Claim case for ${row.original.target_label ?? row.original.target_id}`}
            >
              Claim
            </Button>
          ) : null,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- doClaim only uses stable mutation helpers
    [],
  );

  return (
    <div className="space-y-4">
      <Tabs value={status} onValueChange={(next) => set({ status: next })}>
        <TabsList aria-label="Case status">
          {STATUS_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
              {tab.value === status && query.data ? ` (${query.data.total})` : ''}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <DataTable
        caption={`Moderation cases: ${titleCase(status)}`}
        data={rows}
        columns={columns}
        getRowId={(row) => row.id}
        isLoading={query.isPending}
        error={tableError(query.error, () => void query.refetch(), "Couldn't load the queue")}
        onRowActivate={(row) => set({ case: row.id, page: String(page) })}
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: query.data?.total ?? 0,
          onPageChange: (next) => set({ page: String(next), case: undefined }),
        }}
        emptyState={
          <EmptyState
            headingLevel="h3"
            icon={<Flag className="h-6 w-6" strokeWidth={1.75} />}
            title="The queue is clear"
            description="No cases match this view. New reports will show up here."
            action={
              activeCount > 0
                ? {
                    label: 'Clear filters',
                    onClick: () => set({ severity: undefined, target_type: undefined }),
                  }
                : undefined
            }
          />
        }
        toolbar={
          <FilterBar
            label="Filter cases"
            activeCount={activeCount}
            onReset={() => set({ severity: undefined, target_type: undefined })}
          >
            <FilterSelect
              label="Severity"
              value={values.severity}
              onChange={(severity) => set({ severity })}
              options={SEVERITY_OPTIONS}
            />
            <FilterSelect
              label="Target"
              value={values.target_type}
              onChange={(target_type) => set({ target_type })}
              options={TARGET_OPTIONS}
            />
            <p className="pb-2 text-xs text-fg-muted">
              Shortcuts: J / K next and previous, D dismiss, R remove
            </p>
          </FilterBar>
        }
      />
      <CaseSheet
        row={selected}
        onClose={() => set({ case: undefined, page: String(page) })}
        onClaim={(row) => void doClaim(row)}
        claiming={claim.isPending}
        onAction={(row, action) => setPending({ row, action })}
      />
      {pending ? (
        <CaseActionDialog
          row={pending.row}
          action={pending.action}
          onClose={() => setPending(null)}
        />
      ) : null}
    </div>
  );
}
