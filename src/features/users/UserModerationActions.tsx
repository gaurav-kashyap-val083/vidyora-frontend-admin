import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminToast } from '@/components/ui/adminToast';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { adminPanelApi, type AdminUserDetail } from '@/lib/api/endpoints/adminPanel';
import { hasStaffPermission } from '@/lib/auth/permissions';
import { getErrorMessage } from '@/lib/utils/format';

type UserAction = 'suspend' | 'ban' | 'unsuspend' | 'reset';

const COPY: Record<UserAction, { title: string; description: string; label: string }> = {
  suspend: {
    title: 'Suspend user',
    description: 'The account is suspended until lifted. You can set an optional end date.',
    label: 'Suspend',
  },
  ban: {
    title: 'Ban user',
    description: 'The account is banned from the platform.',
    label: 'Ban user',
  },
  unsuspend: {
    title: 'Restore user',
    description: 'The account returns to active status.',
    label: 'Restore',
  },
  reset: {
    title: 'Send password reset email',
    description:
      'The user receives a 30-minute reset link. Existing sessions stay until they reset.',
    label: 'Send reset email',
  },
};

function runAction(userId: string, action: UserAction, reason: string, until: string) {
  if (action === 'ban') return adminPanelApi.banUser(userId, { reason });
  if (action === 'unsuspend') return adminPanelApi.unsuspendUser(userId);
  if (action === 'reset') return adminPanelApi.sendPasswordReset(userId);
  return adminPanelApi.suspendUser(userId, {
    reason,
    until: until ? new Date(until).toISOString() : null,
  });
}

export function UserModerationActions({ user }: { user: AdminUserDetail }) {
  const { data: me } = useAdminMe();
  const queryClient = useQueryClient();
  const [action, setAction] = useState<UserAction | null>(null);
  const [until, setUntil] = useState('');
  const canSuspend = hasStaffPermission(me, 'users.suspend');
  const canBan = hasStaffPermission(me, 'users.ban');
  const canReset = hasStaffPermission(me, 'users.password_reset');
  const restricted = user.status === 'suspended' || user.status === 'banned';

  const mutation = useMutation({
    mutationFn: (input: { action: UserAction; reason: string }) =>
      runAction(user.id, input.action, input.reason, until),
    onSuccess: (_data, input) => {
      setAction(null);
      if (input.action === 'reset') {
        adminToast.success('Password reset email sent');
      }
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });

  const open = (next: UserAction) => {
    mutation.reset();
    setUntil('');
    setAction(next);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {user.is_staff ? (
        <p className="w-full text-sm text-fg-muted">
          Staff accounts cannot be suspended or banned.
        </p>
      ) : null}
      {canReset && user.status === 'active' ? (
        <Button variant="secondary" onClick={() => open('reset')}>
          Reset password
        </Button>
      ) : null}
      {!user.is_staff && canSuspend && !restricted ? (
        <Button variant="secondary" onClick={() => open('suspend')}>
          Suspend
        </Button>
      ) : null}
      {!user.is_staff && canSuspend && restricted && (user.status !== 'banned' || canBan) ? (
        <Button variant="secondary" onClick={() => open('unsuspend')}>
          Restore account
        </Button>
      ) : null}
      {!user.is_staff && canBan && user.status !== 'banned' ? (
        <Button variant="danger" onClick={() => open('ban')}>
          Ban
        </Button>
      ) : null}

      {action ? (
        <ConfirmDialog
          open
          title={COPY[action].title}
          description={COPY[action].description}
          confirmLabel={COPY[action].label}
          danger={action !== 'unsuspend' && action !== 'reset'}
          requireReason={action !== 'unsuspend' && action !== 'reset'}
          pending={mutation.isPending}
          error={getErrorMessage(mutation.error)}
          onClose={() => setAction(null)}
          onConfirm={(reason) => mutation.mutate({ action, reason })}
        >
          {action === 'suspend' ? (
            <Input
              label="Suspend until (optional)"
              type="datetime-local"
              value={until}
              onChange={(event) => setUntil(event.target.value)}
            />
          ) : null}
        </ConfirmDialog>
      ) : null}
    </div>
  );
}
