import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { adminPanelApi, type AdminChannelDetail } from '@/lib/api/endpoints/adminPanel';
import { hasStaffPermission } from '@/lib/auth/permissions';
import { getErrorMessage } from '@/lib/utils/format';

export function ChannelActions({ channel }: { channel: AdminChannelDetail }) {
  const { data: me } = useAdminMe();
  const queryClient = useQueryClient();
  const [confirmSuspend, setConfirmSuspend] = useState(false);
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'channels'] });
  };

  const verify = useMutation({
    mutationFn: () => adminPanelApi.verifyChannel(channel.id, !channel.is_verified),
    onSuccess: invalidate,
  });
  const suspend = useMutation({
    mutationFn: (reason: string) => adminPanelApi.suspendChannel(channel.id, reason),
    onSuccess: () => {
      setConfirmSuspend(false);
      invalidate();
    },
  });
  const verifyError = getErrorMessage(verify.error);

  return (
    <div className="space-y-3">
      {verifyError ? <Alert variant="error">{verifyError}</Alert> : null}
      <div className="flex flex-wrap gap-2">
        {hasStaffPermission(me, 'channels.verify') ? (
          <Button variant="secondary" loading={verify.isPending} onClick={() => verify.mutate()}>
            {channel.is_verified ? 'Remove verification' : 'Verify channel'}
          </Button>
        ) : null}
        {hasStaffPermission(me, 'channels.suspend') && channel.status !== 'suspended' ? (
          <Button
            variant="danger"
            onClick={() => {
              suspend.reset();
              setConfirmSuspend(true);
            }}
          >
            Suspend channel
          </Button>
        ) : null}
      </div>
      <ConfirmDialog
        open={confirmSuspend}
        title="Suspend channel"
        description={`Suspend ${channel.name}? This panel has no option to lift a channel suspension.`}
        confirmLabel="Suspend channel"
        danger
        requireReason
        pending={suspend.isPending}
        error={getErrorMessage(suspend.error)}
        onClose={() => setConfirmSuspend(false)}
        onConfirm={(reason) => suspend.mutate(reason)}
      />
    </div>
  );
}
