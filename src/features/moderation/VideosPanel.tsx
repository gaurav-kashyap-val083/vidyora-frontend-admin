import type { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, Video } from 'lucide-react';
import { useMemo, useState } from 'react';

import { tableError } from '@/components/data/tableError';
import { DataTable } from '@/components/data/DataTable';
import { FilterBar } from '@/components/data/FilterBar';
import { FilterSelect } from '@/components/data/FilterSelect';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Select } from '@/components/ui/Select';
import { SearchInput } from '@/components/ui/SearchInput';
import { StatusPill } from '@/components/ui/StatusPill';
import { adminToast } from '@/components/ui/adminToast';
import { formatDate, formatNumber, titleCase } from '@/lib/admin/format';
import { RESTORE_REASON_OPTIONS, SANCTION_REASON_OPTIONS } from '@/lib/admin/reasonCodes';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import {
  useAdminVideos,
  useModerateVideo,
  type AdminVideoRow,
  type VideoFilters,
  type VideoModerateRequest,
} from '@/lib/api/endpoints/adminModeration';
import { useUrlFilters } from '@/lib/hooks/useUrlFilters';

const FILTER_KEYS = ['q', 'moderation_state', 'status', 'page'] as const;
const PAGE_SIZE = 25;
type VideoAction = VideoModerateRequest['action'];

const MODERATION_STATE_OPTIONS = [
  { value: 'ok', label: 'Visible' },
  { value: 'hidden', label: 'Hidden' },
  { value: 'removed', label: 'Removed' },
  { value: 'age_restricted_by_admin', label: 'Age-restricted' },
];
const STATUS_OPTIONS = ['uploading', 'uploaded', 'processing', 'ready', 'failed'].map((value) => ({
  value,
  label: titleCase(value),
}));
const ACTION_LABEL: Record<VideoAction, string> = {
  hide: 'Hide video',
  remove: 'Remove video',
  restore: 'Restore video',
  age_restrict: 'Age-restrict video',
};

function stateStatus(state: string): string {
  if (state === 'ok') return 'active';
  if (state === 'age_restricted_by_admin') return 'age_restricted';
  return state;
}

export function VideosPanel() {
  const { values, set, reset, page } = useUrlFilters(FILTER_KEYS);
  const filters: VideoFilters = {
    q: values.q || undefined,
    moderation_state: values.moderation_state || undefined,
    status: values.status || undefined,
    page,
    page_size: PAGE_SIZE,
  };
  const query = useAdminVideos(filters);
  const moderate = useModerateVideo();
  const [pending, setPending] = useState<{ video: AdminVideoRow; action: VideoAction } | null>(
    null,
  );
  const [reasonCode, setReasonCode] = useState('');
  const activeCount = [values.q, values.moderation_state, values.status].filter(Boolean).length;

  const close = () => {
    setPending(null);
    setReasonCode('');
    moderate.reset();
  };

  const submit = async (note: string) => {
    if (!pending) return;
    try {
      await moderate.mutateAsync({
        id: pending.video.id,
        body: { action: pending.action, reason_code: reasonCode, note },
      });
      adminToast.success(`${ACTION_LABEL[pending.action]} done`);
      close();
    } catch {
      // Shown inside the dialog.
    }
  };

  const columns = useMemo<ColumnDef<AdminVideoRow>[]>(
    () => [
      {
        id: 'video',
        header: 'Video',
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="truncate font-medium text-fg">{row.original.title}</p>
            <p className="truncate font-mono text-xs text-fg-muted">{row.original.public_id}</p>
          </div>
        ),
      },
      { id: 'channel', header: 'Channel', cell: ({ row }) => `@${row.original.channel_handle}` },
      { id: 'views', header: 'Views', cell: ({ row }) => formatNumber(row.original.view_count) },
      {
        id: 'visibility',
        header: 'Visibility',
        cell: ({ row }) => titleCase(row.original.visibility),
      },
      { id: 'processing', header: 'Processing', cell: ({ row }) => titleCase(row.original.status) },
      {
        id: 'uploaded',
        header: 'Uploaded',
        cell: ({ row }) => formatDate(row.original.created_at),
      },
      {
        id: 'moderation',
        header: 'Moderation',
        cell: ({ row }) => (
          <StatusPill
            status={stateStatus(row.original.moderation_state)}
            label={
              MODERATION_STATE_OPTIONS.find((o) => o.value === row.original.moderation_state)?.label
            }
          />
        ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        enableHiding: false,
        cell: ({ row }) => {
          const restorable = row.original.moderation_state !== 'ok';
          const actions: VideoAction[] = restorable
            ? ['restore']
            : ['hide', 'age_restrict', 'remove'];
          if (restorable && row.original.moderation_state !== 'removed') actions.push('remove');
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton
                  label={`Moderate ${row.original.title}`}
                  icon={
                    <MoreHorizontal aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                  }
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {actions.map((action) => (
                  <DropdownMenuItem
                    key={action}
                    destructive={action === 'remove'}
                    onSelect={() => setPending({ video: row.original, action })}
                  >
                    {ACTION_LABEL[action]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [],
  );

  return (
    <>
      <DataTable
        caption="Videos"
        data={query.data?.items ?? []}
        columns={columns}
        getRowId={(row) => row.id}
        isLoading={query.isPending}
        error={tableError(query.error, () => void query.refetch(), "Couldn't load videos")}
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: query.data?.total ?? 0,
          onPageChange: (next) => set({ page: String(next) }),
        }}
        emptyState={
          <EmptyState
            headingLevel="h3"
            icon={<Video className="h-6 w-6" strokeWidth={1.75} />}
            title="No videos match these filters"
            description="Try another title or clear the filters."
            action={activeCount > 0 ? { label: 'Clear filters', onClick: reset } : undefined}
          />
        }
        toolbar={
          <FilterBar label="Filter videos" activeCount={activeCount} onReset={reset}>
            <SearchInput
              label="Search videos"
              placeholder="Title"
              defaultValue={values.q}
              onSearch={(q) => set({ q })}
              className="w-64"
            />
            <FilterSelect
              label="Moderation"
              value={values.moderation_state}
              onChange={(moderation_state) => set({ moderation_state })}
              options={MODERATION_STATE_OPTIONS}
            />
            <FilterSelect
              label="Processing"
              value={values.status}
              onChange={(status) => set({ status })}
              options={STATUS_OPTIONS}
            />
          </FilterBar>
        }
      />
      {pending ? (
        <ConfirmDialog
          open
          onOpenChange={(next) => (next ? undefined : close())}
          title={`${ACTION_LABEL[pending.action]}: ${pending.video.title}?`}
          description="This is recorded in the audit log. The channel owner is notified."
          confirmLabel={ACTION_LABEL[pending.action]}
          variant={pending.action === 'remove' ? 'danger' : 'primary'}
          reasonLabel="Note (saved to the audit log)"
          confirmDisabled={!reasonCode}
          loading={moderate.isPending}
          errorMessage={moderate.error ? adminErrorMessage(moderate.error) : undefined}
          onConfirm={({ reason }) => submit(reason)}
        >
          <Select
            label="Reason code"
            value={reasonCode || undefined}
            onValueChange={setReasonCode}
            options={
              pending.action === 'restore' ? RESTORE_REASON_OPTIONS : SANCTION_REASON_OPTIONS
            }
            placeholder="Choose a reason"
          />
        </ConfirmDialog>
      ) : null}
    </>
  );
}
