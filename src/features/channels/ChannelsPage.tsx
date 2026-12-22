import type { ColumnDef } from '@tanstack/react-table';
import { BadgeCheck, Tv } from 'lucide-react';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { tableError } from '@/components/data/tableError';
import { DataTable } from '@/components/data/DataTable';
import { FilterBar } from '@/components/data/FilterBar';
import { FilterSelect } from '@/components/data/FilterSelect';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { SearchInput } from '@/components/ui/SearchInput';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatBytes, formatNumber } from '@/lib/admin/format';
import {
  useAdminChannels,
  type AdminChannelRow,
  type ChannelFilters,
} from '@/lib/api/endpoints/adminChannels';
import { useUrlFilters } from '@/lib/hooks/useUrlFilters';

import { ChannelActions } from './ChannelActions';

const FILTER_KEYS = ['q', 'status', 'verified', 'plan', 'page'] as const;
const PAGE_SIZE = 25;

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'deleted', label: 'Deleted' },
];
const VERIFIED_OPTIONS = [
  { value: 'true', label: 'Verified' },
  { value: 'false', label: 'Not verified' },
];

export function ChannelsPage() {
  const navigate = useNavigate();
  const { values, set, reset, page } = useUrlFilters(FILTER_KEYS);
  const filters: ChannelFilters = {
    q: values.q || undefined,
    status: (values.status || undefined) as ChannelFilters['status'],
    verified: values.verified ? values.verified === 'true' : undefined,
    plan: values.plan || undefined,
    page,
    page_size: PAGE_SIZE,
  };
  const query = useAdminChannels(filters);
  const activeCount = [values.q, values.status, values.verified, values.plan].filter(
    Boolean,
  ).length;

  const columns = useMemo<ColumnDef<AdminChannelRow>[]>(
    () => [
      {
        id: 'channel',
        header: 'Channel',
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="flex items-center gap-1 truncate font-medium text-fg">
              {row.original.name}
              {row.original.is_verified ? (
                <BadgeCheck
                  aria-label="Verified"
                  className="h-4 w-4 shrink-0 text-primary"
                  strokeWidth={1.75}
                />
              ) : null}
            </p>
            <p className="truncate text-xs text-fg-muted">@{row.original.handle}</p>
          </div>
        ),
      },
      { id: 'owner', header: 'Owner', cell: ({ row }) => `@${row.original.owner_handle}` },
      { id: 'plan', header: 'Plan', accessorKey: 'plan_key' },
      {
        id: 'storage',
        header: 'Storage',
        cell: ({ row }) => formatBytes(row.original.storage_used_bytes),
      },
      {
        id: 'followers',
        header: 'Followers',
        cell: ({ row }) => formatNumber(row.original.follower_count),
      },
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        enableHiding: false,
        cell: ({ row }) => <ChannelActions channel={row.original} />,
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Channels" description="Review channels, verification and suspensions." />
      <DataTable
        caption="Channels"
        data={query.data?.items ?? []}
        columns={columns}
        getRowId={(row) => row.id}
        isLoading={query.isPending}
        error={tableError(query.error, () => void query.refetch(), "Couldn't load channels")}
        onRowActivate={(row) => navigate(`/channels/${row.id}`)}
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: query.data?.total ?? 0,
          onPageChange: (next) => set({ page: String(next) }),
        }}
        emptyState={
          <EmptyState
            headingLevel="h3"
            icon={<Tv className="h-6 w-6" strokeWidth={1.75} />}
            title="No channels match these filters"
            description="Try a different name or handle, or clear the filters."
            action={activeCount > 0 ? { label: 'Clear filters', onClick: reset } : undefined}
          />
        }
        toolbar={
          <FilterBar label="Filter channels" activeCount={activeCount} onReset={reset}>
            <SearchInput
              label="Search channels"
              placeholder="Name or handle"
              defaultValue={values.q}
              onSearch={(q) => set({ q })}
              className="w-64"
            />
            <FilterSelect
              label="Status"
              value={values.status}
              onChange={(status) => set({ status })}
              options={STATUS_OPTIONS}
            />
            <FilterSelect
              label="Verification"
              value={values.verified}
              onChange={(verified) => set({ verified })}
              options={VERIFIED_OPTIONS}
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
    </div>
  );
}
