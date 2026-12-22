import type { ColumnDef } from '@tanstack/react-table';
import { ScrollText } from 'lucide-react';
import { useMemo, useState } from 'react';

import { tableError } from '@/components/data/tableError';
import { DataTable } from '@/components/data/DataTable';
import { FilterBar } from '@/components/data/FilterBar';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { formatDateTime } from '@/lib/admin/format';
import { useAuditLogs, type AuditFilters, type AuditLogRow } from '@/lib/api/endpoints/adminAudit';
import { useUrlFilters } from '@/lib/hooks/useUrlFilters';

import { AuditDetailSheet } from './AuditDetailSheet';

const FILTER_KEYS = ['actor', 'action', 'target_type', 'target_id', 'from', 'to', 'page'] as const;
const PAGE_SIZE = 50;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A local calendar day boundary as an ISO timestamp. */
function dayBoundary(date: string, end: boolean): string | undefined {
  if (!date) return undefined;
  const value = new Date(`${date}T${end ? '23:59:59.999' : '00:00:00'}`);
  return Number.isNaN(value.getTime()) ? undefined : value.toISOString();
}

export function AuditLogPage() {
  const { values, set, reset, page } = useUrlFilters(FILTER_KEYS);
  const actorInvalid = values.actor !== '' && !UUID.test(values.actor);
  const filters: AuditFilters = {
    actor: values.actor && !actorInvalid ? values.actor : undefined,
    action: values.action || undefined,
    target_type: values.target_type || undefined,
    target_id: values.target_id || undefined,
    from: dayBoundary(values.from, false),
    to: dayBoundary(values.to, true),
    page,
    page_size: PAGE_SIZE,
  };
  const query = useAuditLogs(filters);
  const [selected, setSelected] = useState<AuditLogRow | null>(null);
  const activeCount = [
    values.actor,
    values.action,
    values.target_type,
    values.target_id,
    values.from,
    values.to,
  ].filter(Boolean).length;

  const columns = useMemo<ColumnDef<AuditLogRow>[]>(
    () => [
      { id: 'time', header: 'Time', cell: ({ row }) => formatDateTime(row.original.occurred_at) },
      {
        id: 'actor',
        header: 'Actor',
        cell: ({ row }) => row.original.actor_display_name ?? 'System',
      },
      {
        id: 'action',
        header: 'Action',
        cell: ({ row }) => <span className="font-mono text-[13px]">{row.original.action}</span>,
      },
      {
        id: 'target',
        header: 'Target',
        cell: ({ row }) => (
          <span className="font-mono text-[13px]">
            {row.original.target_type}
            {row.original.target_id ? `: ${row.original.target_id.slice(0, 8)}` : ''}
          </span>
        ),
      },
      {
        id: 'ip',
        header: 'IP',
        cell: ({ row }) => (
          <span className="font-mono text-[13px]">{row.original.actor_ip ?? '—'}</span>
        ),
      },
      {
        id: 'details',
        header: 'Details',
        enableHiding: false,
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="secondary"
            onClick={(event) => {
              event.stopPropagation();
              setSelected(row.original);
            }}
            aria-label={`View details for ${row.original.action}`}
          >
            View
          </Button>
        ),
      },
    ],
    [],
  );

  const field = (
    key: (typeof FILTER_KEYS)[number],
    label: string,
    extra?: { type?: string; placeholder?: string; error?: string; width?: string },
  ) => (
    <Input
      key={values[key]}
      label={label}
      type={extra?.type}
      placeholder={extra?.placeholder}
      defaultValue={values[key]}
      error={extra?.error}
      containerClassName={extra?.width ?? 'w-44'}
      onBlur={(event) => set({ [key]: event.target.value.trim() })}
      onKeyDown={(event) => {
        if (event.key === 'Enter') set({ [key]: event.currentTarget.value.trim() });
      }}
    />
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit log"
        description="A permanent record of admin and sensitive actions. Entries can't be edited or deleted."
      />
      <DataTable
        caption="Audit log"
        data={query.data?.items ?? []}
        columns={columns}
        getRowId={(row) => String(row.id)}
        isLoading={query.isPending}
        loadingRows={10}
        error={tableError(query.error, () => void query.refetch(), "Couldn't load the audit log")}
        onRowActivate={setSelected}
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: query.data?.total ?? 0,
          onPageChange: (next) => set({ page: String(next) }),
        }}
        emptyState={
          <EmptyState
            headingLevel="h3"
            icon={<ScrollText className="h-6 w-6" strokeWidth={1.75} />}
            title="No entries match these filters"
            description="Widen the date range or clear the filters."
            action={activeCount > 0 ? { label: 'Clear filters', onClick: reset } : undefined}
          />
        }
        toolbar={
          <FilterBar label="Filter audit log" activeCount={activeCount} onReset={reset}>
            {field('actor', 'Actor id', {
              placeholder: 'User id',
              width: 'w-72',
              error: actorInvalid ? 'Enter a full user id.' : undefined,
            })}
            {field('action', 'Action', { placeholder: 'user.suspend' })}
            {field('target_type', 'Target type', { placeholder: 'user' })}
            {field('target_id', 'Target id', { width: 'w-56' })}
            {field('from', 'From', { type: 'date', width: 'w-40' })}
            {field('to', 'To', { type: 'date', width: 'w-40' })}
          </FilterBar>
        }
      />
      <AuditDetailSheet row={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
