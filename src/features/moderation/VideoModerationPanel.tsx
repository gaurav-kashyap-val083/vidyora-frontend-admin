import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Search, Video } from 'lucide-react';
import { useState } from 'react';

import { PaginationBar } from '@/components/layout/PaginationBar';
import { StatusBadge } from '@/components/layout/StatusBadge';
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
import { VideoModerateDialog } from '@/features/moderation/VideoModerateDialog';
import { adminPanelApi, type AdminVideo } from '@/lib/api/endpoints/adminPanel';
import { hasStaffPermission } from '@/lib/auth/permissions';
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { formatDateTime, getErrorMessage } from '@/lib/utils/format';

const PAGE_SIZE = 20;
const SELECT_CLASS =
  'h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function VideoModerationPanel() {
  const { data: me } = useAdminMe();
  const canRead = hasStaffPermission(me, 'videos.read');
  const canModerate = hasStaffPermission(me, 'videos.moderate');
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminVideo | null>(null);
  const q = useDebouncedValue(search.trim());

  const videos = useQuery({
    queryKey: ['admin', 'videos', q, stateFilter, page],
    queryFn: ({ signal }) =>
      adminPanelApi.listAdminVideos(
        { q, moderation_state: stateFilter, page, page_size: PAGE_SIZE },
        signal,
      ),
    enabled: canRead,
    placeholderData: keepPreviousData,
  });
  const error = getErrorMessage(videos.error);

  if (!canRead) {
    return <Alert>You do not have permission to list videos.</Alert>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <label htmlFor="admin-video-search" className="sr-only">
            Search videos
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            />
            <input
              id="admin-video-search"
              type="search"
              placeholder="Title, id, or channel"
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
            htmlFor="admin-video-state"
            className="block text-[11px] font-medium text-fg-muted"
          >
            Moderation state
          </label>
          <select
            id="admin-video-state"
            value={stateFilter}
            onChange={(event) => {
              setStateFilter(event.target.value);
              setPage(1);
            }}
            className={SELECT_CLASS}
          >
            <option value="">All</option>
            <option value="ok">OK</option>
            <option value="hidden">Hidden</option>
            <option value="removed">Removed</option>
            <option value="age_restricted_by_admin">Age restricted</option>
          </select>
        </div>
      </div>

      {error ? <Alert variant="error">{error}</Alert> : null}
      {videos.isPending ? <p className="text-sm text-fg-muted">Loading videos...</p> : null}
      {videos.data ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Video</TableHead>
              <TableHead>Channel</TableHead>
              <TableHead>Publish</TableHead>
              <TableHead>Moderation</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {videos.data.items.length === 0 ? (
              <TableEmpty
                colSpan={6}
                icon={<Video className="h-6 w-6" />}
                title="No videos found"
                description="Try another search or moderation filter."
              />
            ) : null}
            {videos.data.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="font-medium text-fg">{item.title}</div>
                  <div className="font-mono text-xs text-fg-muted">{item.public_id}</div>
                </TableCell>
                <TableCell>
                  <div className="text-fg">{item.channel_name}</div>
                  <div className="text-xs text-fg-muted">@{item.channel_handle}</div>
                </TableCell>
                <TableCell>
                  <StatusBadge status={item.publish_state} />
                </TableCell>
                <TableCell>
                  <StatusBadge status={item.moderation_state} />
                </TableCell>
                <TableCell className="whitespace-nowrap text-fg-muted">
                  {formatDateTime(item.created_at)}
                </TableCell>
                <TableCell className="text-right">
                  {canModerate ? (
                    <Button size="sm" onClick={() => setSelected(item)}>
                      Moderate
                    </Button>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : null}

      <PaginationBar meta={videos.data?.meta} onPageChange={setPage} alwaysShow />
      {selected ? <VideoModerateDialog video={selected} onClose={() => setSelected(null)} /> : null}
    </div>
  );
}
