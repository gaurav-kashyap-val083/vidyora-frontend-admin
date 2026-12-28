import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MoreHorizontal } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { adminToast } from '@/components/ui/adminToast';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { adminPanelApi, type AdminUserListItem } from '@/lib/api/endpoints/adminPanel';
import { hasStaffPermission } from '@/lib/auth/permissions';
import { getErrorMessage } from '@/lib/utils/format';

export function UserListActions({ user }: { user: AdminUserListItem }) {
  const { data: me } = useAdminMe();
  const queryClient = useQueryClient();
  const [resetOpen, setResetOpen] = useState(false);
  const canReset = hasStaffPermission(me, 'users.password_reset') && user.status === 'active';
  const reset = useMutation({
    mutationFn: () => adminPanelApi.sendPasswordReset(user.id),
    onSuccess: () => {
      setResetOpen(false);
      adminToast.success('Password reset email sent');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });

  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            type="button"
            aria-label={`Actions for ${user.display_name}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <MoreHorizontal aria-hidden="true" className="h-4 w-4" />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            sideOffset={4}
            className="z-50 min-w-[150px] rounded-xl border border-line bg-surface p-1 shadow-pop"
          >
            <DropdownMenu.Item asChild>
              <Link
                to={`/users/${user.id}`}
                className="flex cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg outline-none hover:bg-surface-2"
              >
                View user profile
              </Link>
            </DropdownMenu.Item>
            {canReset ? (
              <DropdownMenu.Item
                className="flex cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg outline-none hover:bg-surface-2"
                onSelect={() => setResetOpen(true)}
              >
                Reset password email
              </DropdownMenu.Item>
            ) : null}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {resetOpen ? (
        <ConfirmDialog
          open
          title="Send password reset email"
          description="The user receives a 30-minute reset link."
          confirmLabel="Send reset email"
          pending={reset.isPending}
          error={getErrorMessage(reset.error)}
          onClose={() => setResetOpen(false)}
          onConfirm={() => reset.mutate()}
        />
      ) : null}
    </>
  );
}
