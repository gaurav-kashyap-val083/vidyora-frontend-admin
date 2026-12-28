import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Rows3 } from 'lucide-react';
import { useMemo, useState } from 'react';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { PageHeader } from '@/components/layout/PageHeader';
import { PaginationBar } from '@/components/layout/PaginationBar';
import { UnderlineTabs } from '@/components/layout/UnderlineTabs';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { adminToast } from '@/components/ui/adminToast';
import { AnnouncementForm } from '@/features/announcements/AnnouncementForm';
import { AnnouncementsTable } from '@/features/announcements/AnnouncementsTable';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { adminPanelApi, type Announcement } from '@/lib/api/endpoints/adminPanel';
import { hasStaffPermission } from '@/lib/auth/permissions';
import { cn } from '@/lib/utils/cn';
import { getErrorMessage } from '@/lib/utils/format';

type AnnouncementTab = 'all' | 'draft' | 'scheduled' | 'sent';

export function AnnouncementsPage() {
  const { data: me } = useAdminMe();
  const canWrite = hasStaffPermission(me, 'announcements.write');
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<AnnouncementTab>('all');
  const [dense, setDense] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [sending, setSending] = useState<Announcement | null>(null);

  const announcements = useQuery({
    queryKey: ['admin', 'announcements', page],
    queryFn: ({ signal }) => adminPanelApi.listAnnouncements(page, signal),
    placeholderData: keepPreviousData,
  });

  const send = useMutation({
    mutationFn: (id: string) => adminPanelApi.sendAnnouncement(id),
    onSuccess: (result) => {
      setSending(null);
      adminToast.success(
        result.status === 'scheduled' ? 'Announcement scheduled' : 'Announcement sent',
      );
      void queryClient.invalidateQueries({ queryKey: ['admin', 'announcements'] });
    },
    onError: (error) => {
      adminToast.error('Could not send announcement', getErrorMessage(error) ?? undefined);
    },
  });

  const filteredItems = useMemo(() => {
    const items = announcements.data?.items ?? [];
    if (tab === 'all') return items;
    return items.filter((item) => item.status === tab);
  }, [announcements.data?.items, tab]);

  const error = getErrorMessage(announcements.error);

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb="Announcements"
        title="Announcements"
        description="Tell groups of people what's new. Moderators write drafts; super admins send them."
        aside={
          canWrite ? (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus aria-hidden="true" className="h-4 w-4" />
              <span>New announcement</span>
            </Button>
          ) : null
        }
      />

      <UnderlineTabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'draft', label: 'Drafts' },
          { id: 'scheduled', label: 'Scheduled' },
          { id: 'sent', label: 'Sent' },
        ]}
      />

      {!canWrite ? <Alert>You have read-only access to announcements.</Alert> : null}
      {error ? <Alert variant="error">{error}</Alert> : null}

      <div className="flex justify-end">
        <Button
          variant="secondary"
          size="sm"
          aria-pressed={dense}
          onClick={() => setDense((prev) => !prev)}
          className={cn(dense && 'border-primary/40 bg-primary-soft text-primary')}
        >
          <Rows3 aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Dense</span>
        </Button>
      </div>

      {announcements.isPending ? (
        <p className="text-sm text-fg-muted">Loading announcements...</p>
      ) : null}
      {announcements.data ? (
        <AnnouncementsTable
          items={filteredItems}
          dense={dense}
          canWrite={canWrite}
          onCreateNew={() => setCreateOpen(true)}
          onSend={(item) => {
            send.reset();
            setSending(item);
          }}
        />
      ) : null}

      <PaginationBar meta={announcements.data?.meta} onPageChange={setPage} alwaysShow />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>New announcement</DialogTitle>
            <DialogDescription>
              Saved as a draft first. Nothing goes out until it is sent.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <AnnouncementForm onClose={() => setCreateOpen(false)} />
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={sending !== null}
        title="Send announcement"
        description={`Send "${sending?.title ?? ''}" by ${sending?.delivery ?? ''}? This cannot be undone.`}
        confirmLabel={
          sending?.scheduled_at && Date.parse(sending.scheduled_at) > Date.now()
            ? 'Schedule'
            : 'Send now'
        }
        danger
        pending={send.isPending}
        error={getErrorMessage(send.error)}
        onClose={() => setSending(null)}
        onConfirm={() => {
          if (sending) send.mutate(sending.id);
        }}
      />
    </div>
  );
}
