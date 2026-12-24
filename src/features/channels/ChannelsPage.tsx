import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { PageHeader } from '@/components/layout/PageHeader';
import { PaginationBar } from '@/components/layout/PaginationBar';
import { StatusBadge } from '@/components/layout/StatusBadge';
import { Alert } from '@/components/ui/Alert';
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
import { adminPanelApi, type AdminChannelListItem } from '@/lib/api/endpoints/adminPanel';
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { getErrorMessage } from '@/lib/utils/format';

const PAGE_SIZE = 20;

function ChannelsTable({ channels }: { channels: AdminChannelListItem[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Channel</TableHead>
          <TableHead>Owner</TableHead>
          <TableHead>Plan</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Followers</TableHead>
          <TableHead>Videos</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {channels.length === 0 ? <TableEmpty colSpan={6} title="No channels found" /> : null}
        {channels.map((channel) => (
          <TableRow key={channel.id}>
            <TableCell>
              <Link
                className="font-medium text-primary hover:underline"
                to={`/channels/${channel.id}`}
              >
                {channel.name}
              </Link>
              <div className="text-xs text-fg-muted">@{channel.handle}</div>
            </TableCell>
            <TableCell>{channel.owner_display_name}</TableCell>
            <TableCell>{channel.plan_key}</TableCell>
            <TableCell className="space-x-2">
              <StatusBadge status={channel.status} />
              {channel.is_verified ? <Badge variant="primary">Verified</Badge> : null}
            </TableCell>
            <TableCell>{channel.follower_count}</TableCell>
            <TableCell>{channel.video_count}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function ChannelsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search.trim());
  const channelsQuery = useQuery({
    queryKey: ['admin', 'channels', 'list', q, page],
    queryFn: ({ signal }) => adminPanelApi.listChannels({ q, page, page_size: PAGE_SIZE }, signal),
    placeholderData: keepPreviousData,
  });
  const error = getErrorMessage(channelsQuery.error);

  return (
    <div className="space-y-6">
      <PageHeader
        screen="S-36"
        title="Channels"
        description="Search and manage creator channels."
      />
      <Input
        label="Search channels"
        type="search"
        placeholder="Name or handle"
        containerClassName="max-w-md"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
          setPage(1);
        }}
      />
      {error ? <Alert variant="error">{error}</Alert> : null}
      {channelsQuery.isPending ? (
        <p className="text-sm text-fg-muted">Loading channels...</p>
      ) : null}
      {channelsQuery.data ? <ChannelsTable channels={channelsQuery.data.items} /> : null}
      <PaginationBar meta={channelsQuery.data?.meta} onPageChange={setPage} />
    </div>
  );
}
