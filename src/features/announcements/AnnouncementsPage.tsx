import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { PageHeader } from '@/components/layout/PageHeader';
import { PaginationBar } from '@/components/layout/PaginationBar';
import { Alert } from '@/components/ui/Alert';
import { AnnouncementForm } from '@/features/announcements/AnnouncementForm';
import { AnnouncementsTable } from '@/features/announcements/AnnouncementsTable';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { adminPanelApi, type Announcement } from '@/lib/api/endpoints/adminPanel';
import { hasStaffPermission } from '@/lib/auth/permissions';
import { adminToast } from '@/components/ui/adminToast';
import { getErrorMessage } from '@/lib/utils/format';

export function AnnouncementsPage() {
  const { data: me } = useAdminMe();
  const canWrite = hasStaffPermission(me, 'announcements.write');
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [sending, setSending] = useState<Announcement | null>(null);
  const announcements = useQuery({
    queryKey: ['admin', 'announcements', page],
    queryFn: ({ signal }) => adminPanelApi.listAnnouncements(page, signal),
    placeholderData: keepPreviousData,
  });
  const send = useMutation({
    mutationFn: (id: string) => adminPanelApi.sendAnnouncement(id),
    onSuccess: () => {
      setSending(null);
      adminToast.success('Announcement sent');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'announcements'] });
    },
    onError: (error) => {
      adminToast.error('Could not send announcement', getErrorMessage(error) ?? undefined);
    },
  });
  const error = getErrorMessage(announcements.error);

  return (
    <div className="space-y-6">
      <PageHeader
        screen="S-44"
        title="Announcements"
        description="Draft platform announcements and send them when ready."
      />
      {canWrite ? <AnnouncementForm /> : <Alert>You have read-only access to announcements.</Alert>}
      {error ? <Alert variant="error">{error}</Alert> : null}
      {announcements.isPending ? (
        <p className="text-sm text-fg-muted">Loading announcements...</p>
      ) : null}
      {announcements.data ? (
        <AnnouncementsTable
          items={announcements.data.items}
          onSend={(item) => {
            send.reset();
            setSending(item);
          }}
        />
      ) : null}
      <PaginationBar meta={announcements.data?.meta} onPageChange={setPage} />
      <ConfirmDialog
        open={sending !== null}
        title="Send announcement"
        description={`Send "${sending?.title ?? ''}" by ${sending?.delivery ?? ''}? This cannot be undone.`}
        confirmLabel="Send now"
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
