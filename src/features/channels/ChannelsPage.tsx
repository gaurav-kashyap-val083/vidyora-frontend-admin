import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { MoreHorizontal, Search, Tv } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { PageHeader } from '@/components/layout/PageHeader';
import { PaginationBar } from '@/components/layout/PaginationBar';
import { StatusBadge } from '@/components/layout/StatusBadge';
import { TableToolbar, type ColumnToggle } from '@/components/layout/TableToolbar';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import { adminPanelApi, type AdminChannelListItem } from '@/lib/api/endpoints/adminPanel';
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { getErrorMessage } from '@/lib/utils/format';

const PAGE_SIZE = 20;

const SELECT_CLASS =
  'h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function ChannelsTable({
  channels,
  dense,
  visibleCols,
}: {
  channels: AdminChannelListItem[];
  dense: boolean;
  visibleCols: Record<string, boolean>;
}) {
  const activeColCount =
    1 +
    (visibleCols.owner ? 1 : 0) +
    (visibleCols.plan ? 1 : 0) +
    (visibleCols.videos ? 1 : 0) +
    (visibleCols.followers ? 1 : 0) +
    (visibleCols.status ? 1 : 0) +
    1;

  return (
    <Table dense={dense}>
      <TableHeader>
        <TableRow>
          <TableHead>Channel</TableHead>
          {visibleCols.owner ? <TableHead>Owner</TableHead> : null}
          {visibleCols.plan ? <TableHead>Plan</TableHead> : null}
          {visibleCols.videos ? <TableHead>Videos</TableHead> : null}
          {visibleCols.followers ? <TableHead>Followers</TableHead> : null}
          {visibleCols.status ? <TableHead>Status</TableHead> : null}
          <TableHead className="w-12 text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {channels.length === 0 ? (
          <TableEmpty
            colSpan={activeColCount}
            icon={<Tv className="h-6 w-6" />}
            title="No channels found"
            description="Try adjusting your search or filter criteria."
          />
        ) : null}
        {channels.map((channel) => (
          <TableRow key={channel.id}>
            <TableCell>
              <Link
                className="font-medium text-fg transition-colors hover:text-primary"
                to={`/channels/${channel.id}`}
              >
                {channel.name}
              </Link>
              <div className="text-xs text-fg-muted">@{channel.handle}</div>
            </TableCell>
            {visibleCols.owner ? (
              <TableCell className="text-fg-muted">{channel.owner_display_name}</TableCell>
            ) : null}
            {visibleCols.plan ? (
              <TableCell className="text-fg-muted">{channel.plan_key}</TableCell>
            ) : null}
            {visibleCols.videos ? (
              <TableCell className="text-fg-muted">
                {channel.video_count.toLocaleString('en-IN')}
              </TableCell>
            ) : null}
            {visibleCols.followers ? (
              <TableCell className="text-fg-muted">
                {channel.follower_count.toLocaleString('en-IN')}
              </TableCell>
            ) : null}
            {visibleCols.status ? (
              <TableCell>
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={channel.status} />
                  {channel.is_verified ? <Badge variant="primary">Verified</Badge> : null}
                </div>
              </TableCell>
            ) : null}
            <TableCell className="text-right">
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    aria-label={`Actions for ${channel.name}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MoreHorizontal aria-hidden="true" className="h-4 w-4" />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={4}
                    className="z-50 min-w-[160px] rounded-xl border border-line bg-surface p-1 shadow-pop"
                  >
                    <DropdownMenu.Item asChild>
                      <Link
                        to={`/channels/${channel.id}`}
                        className="flex cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg outline-none hover:bg-surface-2"
                      >
                        Manage channel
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

export function ChannelsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [verifiedFilter, setVerifiedFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('');
  const [dense, setDense] = useState(false);
  const [visibleCols, setVisibleCols] = useState<Record<string, boolean>>({
    owner: true,
    plan: true,
    videos: true,
    followers: true,
    status: true,
  });
  const [page, setPage] = useState(1);

  const q = useDebouncedValue(search.trim());
  const channelsQuery = useQuery({
    queryKey: ['admin', 'channels', 'list', q, page],
    queryFn: ({ signal }) => adminPanelApi.listChannels({ q, page, page_size: PAGE_SIZE }, signal),
    placeholderData: keepPreviousData,
  });

  const filteredChannels = useMemo(() => {
    const items = channelsQuery.data?.items ?? [];
    const planNeedle = planFilter.trim().toLowerCase();
    return items.filter((channel) => {
      if (statusFilter !== 'all' && channel.status !== statusFilter) return false;
      if (verifiedFilter === 'verified' && !channel.is_verified) return false;
      if (verifiedFilter === 'unverified' && channel.is_verified) return false;
      if (planNeedle && !channel.plan_key.toLowerCase().includes(planNeedle)) return false;
      return true;
    });
  }, [channelsQuery.data?.items, statusFilter, verifiedFilter, planFilter]);

  const columns: ColumnToggle[] = [
    { key: 'owner', label: 'Owner', visible: visibleCols.owner },
    { key: 'plan', label: 'Plan', visible: visibleCols.plan },
    { key: 'videos', label: 'Videos', visible: visibleCols.videos },
    { key: 'followers', label: 'Followers', visible: visibleCols.followers },
    { key: 'status', label: 'Status', visible: visibleCols.status },
  ];

  const error = getErrorMessage(channelsQuery.error);

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb="Channels"
        title="Channels"
        description="Review channels, verification and suspensions."
      />

      <TableToolbar
        dense={dense}
        onToggleDense={() => setDense((prev) => !prev)}
        columns={columns}
        onToggleColumn={(key) => setVisibleCols((prev) => ({ ...prev, [key]: !prev[key] }))}
      >
        <div className="min-w-[200px] flex-1">
          <label htmlFor="channels-search" className="sr-only">
            Search channels
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            />
            <input
              id="channels-search"
              type="search"
              placeholder="Name or handle"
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
            htmlFor="channels-status-filter"
            className="block text-[11px] font-medium text-fg-muted"
          >
            Status
          </label>
          <select
            id="channels-status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="channels-verification-filter"
            className="block text-[11px] font-medium text-fg-muted"
          >
            Verification
          </label>
          <select
            id="channels-verification-filter"
            value={verifiedFilter}
            onChange={(event) => setVerifiedFilter(event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">All</option>
            <option value="verified">Verified</option>
            <option value="unverified">Unverified</option>
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="channels-plan-filter"
            className="block text-[11px] font-medium text-fg-muted"
          >
            Plan
          </label>
          <input
            id="channels-plan-filter"
            type="text"
            placeholder="e.g. pro"
            value={planFilter}
            onChange={(event) => setPlanFilter(event.target.value)}
            className="h-9 w-32 rounded-lg border border-line bg-surface px-2.5 text-sm text-fg placeholder:text-fg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </TableToolbar>

      {error ? <Alert variant="error">{error}</Alert> : null}
      {channelsQuery.isPending ? (
        <p className="text-sm text-fg-muted">Loading channels...</p>
      ) : null}
      {channelsQuery.data ? (
        <ChannelsTable channels={filteredChannels} dense={dense} visibleCols={visibleCols} />
      ) : null}
      <PaginationBar meta={channelsQuery.data?.meta} onPageChange={setPage} alwaysShow />
    </div>
  );
}
