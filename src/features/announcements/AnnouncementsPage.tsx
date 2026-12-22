import type { ColumnDef } from '@tanstack/react-table';
import { Megaphone, Plus, Send } from 'lucide-react';
import { useMemo, useState } from 'react';

import { tableError } from '@/components/data/tableError';
import { DataTable } from '@/components/data/DataTable';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { StatusPill } from '@/components/ui/StatusPill';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { adminToast } from '@/components/ui/adminToast';
import { formatDateTime, titleCase } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import {
  useAnnouncements,
  useSendAnnouncement,
  type AnnouncementFilters,
  type AnnouncementOut,
} from '@/lib/api/endpoints/adminAnnouncements';
import { useUrlFilters } from '@/lib/hooks/useUrlFilters';
import { RoleGate } from '@/lib/roles';

import { describeAudience, localInputToIso } from './audience';
import { ComposeAnnouncementDialog } from './ComposeAnnouncementDialog';

const FILTER_KEYS = ['status', 'page'] as const;
const PAGE_SIZE = 25;
const TABS = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Drafts' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'sent', label: 'Sent' },
];

export function AnnouncementsPage() {
  const { values, set, page } = useUrlFilters(FILTER_KEYS);
  const status = values.status || 'all';
  const filters: AnnouncementFilters = {
    status: status === 'all' ? undefined : (status as AnnouncementFilters['status']),
    page,
    page_size: PAGE_SIZE,
  };
  const query = useAnnouncements(filters);
  const send = useSendAnnouncement();
  const [composing, setComposing] = useState(false);
  const [sending, setSending] = useState<AnnouncementOut | null>(null);
  const [schedule, setSchedule] = useState('');

  const closeSend = () => {
    setSending(null);
    setSchedule('');
    send.reset();
  };

  const confirmSend = async () => {
    if (!sending) return;
    const scheduledAt = localInputToIso(schedule);
    try {
      const result = await send.mutateAsync({ id: sending.id, scheduledAt });
      adminToast.success(
        scheduledAt
          ? 'Announcement scheduled'
          : result.queued
            ? 'Announcement is on its way'
            : 'Announcement sent',
      );
      closeSend();
    } catch {
      // Shown inside the dialog.
    }
  };

  const columns = useMemo<ColumnDef<AnnouncementOut>[]>(
    () => [
      {
        id: 'title',
        header: 'Title',
        cell: ({ row }) => <span className="font-medium text-fg">{row.original.title}</span>,
      },
      {
        id: 'delivery',
        header: 'Channel',
        cell: ({ row }) =>
          row.original.delivery === 'both' ? 'Banner and email' : titleCase(row.original.delivery),
      },
      {
        id: 'audience',
        header: 'Audience',
        cell: ({ row }) => describeAudience(row.original.audience),
      },
      {
        id: 'scheduled',
        header: 'Scheduled',
        cell: ({ row }) => formatDateTime(row.original.scheduled_at),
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
        cell: ({ row }) =>
          row.original.status === 'sent' ? null : (
            <RoleGate minRole="super_admin" allow={['super_admin']}>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setSending(row.original)}
                aria-label={`Send ${row.original.title}`}
              >
                <Send aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                Send
              </Button>
            </RoleGate>
          ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Announcements"
        description="Tell groups of people what's new. Moderators write drafts; super admins send them."
        actions={
          <Button onClick={() => setComposing(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            New announcement
          </Button>
        }
      />
      <Tabs
        value={status}
        onValueChange={(next) => set({ status: next === 'all' ? undefined : next })}
      >
        <TabsList aria-label="Announcement status">
          {TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <DataTable
        caption="Announcements"
        data={query.data?.items ?? []}
        columns={columns}
        getRowId={(row) => row.id}
        isLoading={query.isPending}
        enableColumnVisibility={false}
        error={tableError(query.error, () => void query.refetch(), "Couldn't load announcements")}
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: query.data?.total ?? 0,
          onPageChange: (next) => set({ page: String(next) }),
        }}
        emptyState={
          <EmptyState
            headingLevel="h3"
            icon={<Megaphone className="h-6 w-6" strokeWidth={1.75} />}
            title="No announcements here yet"
            description="Write the first one to reach your creators or learners."
            action={{ label: 'New announcement', onClick: () => setComposing(true) }}
          />
        }
      />
      {composing ? <ComposeAnnouncementDialog onClose={() => setComposing(false)} /> : null}
      <ConfirmDialog
        open={sending !== null}
        onOpenChange={(open) => (open ? undefined : closeSend())}
        title={`Send "${sending?.title ?? ''}"?`}
        description={`This reaches: ${sending ? describeAudience(sending.audience) : ''}. Once sent it can't be recalled.`}
        confirmLabel={schedule ? 'Schedule announcement' : 'Send now'}
        variant="primary"
        requireReason={false}
        loading={send.isPending}
        errorMessage={send.error ? adminErrorMessage(send.error) : undefined}
        onConfirm={confirmSend}
      >
        <Input
          label="Schedule for later (optional)"
          type="datetime-local"
          hint="Leave empty to send right away."
          value={schedule}
          onChange={(event) => setSchedule(event.target.value)}
        />
      </ConfirmDialog>
    </div>
  );
}
