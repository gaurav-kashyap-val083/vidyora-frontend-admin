import { Ban, Eye, KeyRound, MoreHorizontal, PauseCircle, PlayCircle, UserCog } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { IconButton } from '@/components/ui/IconButton';
import { Select } from '@/components/ui/Select';
import { adminToast } from '@/components/ui/adminToast';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import {
  useBanUser,
  usePasswordReset,
  useImpersonateUser,
  useSuspendUser,
  useUnsuspendUser,
  type AdminUserRow,
} from '@/lib/api/endpoints/adminUsers';
import {
  RESTORE_REASON_OPTIONS,
  SANCTION_REASON_OPTIONS,
  SUSPEND_DURATION_OPTIONS,
  suspendUntil,
} from '@/lib/admin/reasonCodes';
import { hasAnyRole, useAdminRole } from '@/lib/roles';

import { HandoffError, startImpersonationHandoff } from './impersonationHandoff';

export type UserActionTarget = Pick<
  AdminUserRow,
  'id' | 'display_name' | 'email' | 'handle' | 'status'
>;
type ActionId = 'suspend' | 'ban' | 'unsuspend' | 'reset' | 'impersonate';

const MODERATION_ROLES = ['moderator', 'super_admin'] as const;
const SUPER_ONLY = ['super_admin'] as const;

interface ActionDef {
  id: ActionId;
  label: string;
  icon: ReactNode;
  destructive?: boolean;
}

function availableActions(
  user: UserActionTarget,
  role: ReturnType<typeof useAdminRole>,
): ActionDef[] {
  const icon = (node: typeof Ban) => {
    const Icon = node;
    return <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />;
  };
  const moderate = hasAnyRole(role, MODERATION_ROLES);
  const actions: ActionDef[] = [];
  if (moderate && user.status === 'active') {
    actions.push({ id: 'suspend', label: 'Suspend', icon: icon(PauseCircle), destructive: true });
  }
  if (moderate && user.status !== 'banned' && user.status !== 'pending_deletion') {
    actions.push({ id: 'ban', label: 'Ban', icon: icon(Ban), destructive: true });
  }
  if (moderate && (user.status === 'suspended' || user.status === 'banned')) {
    actions.push({
      id: 'unsuspend',
      label: user.status === 'banned' ? 'Lift ban' : 'Unsuspend',
      icon: icon(PlayCircle),
    });
  }
  actions.push({ id: 'reset', label: 'Send password reset', icon: icon(KeyRound) });
  if (hasAnyRole(role, SUPER_ONLY)) {
    actions.push({ id: 'impersonate', label: 'Impersonate (read-only)', icon: icon(UserCog) });
  }
  return actions;
}

export interface UserActionsProps {
  user: UserActionTarget;
  /** `menu` is a row overflow menu with a View item; `buttons` lays actions out for the detail header. */
  layout?: 'menu' | 'buttons';
}

export function UserActions({ user, layout = 'menu' }: UserActionsProps) {
  const role = useAdminRole();
  const navigate = useNavigate();
  const [active, setActive] = useState<ActionId | null>(null);
  const [reasonCode, setReasonCode] = useState('');
  const [duration, setDuration] = useState('indefinite');

  const suspend = useSuspendUser();
  const ban = useBanUser();
  const unsuspend = useUnsuspendUser();
  const reset = usePasswordReset();
  const impersonate = useImpersonateUser();

  const actions = availableActions(user, role);
  const open = (id: ActionId) => {
    setReasonCode('');
    setDuration('indefinite');
    setActive(id);
  };
  const close = () => {
    setActive(null);
    for (const mutation of [suspend, ban, unsuspend, reset, impersonate]) mutation.reset();
  };

  const run = async (id: ActionId, note: string) => {
    const code = { reason_code: reasonCode, note };
    try {
      if (id === 'suspend') {
        await suspend.mutateAsync({
          id: user.id,
          vars: { ...code, until: suspendUntil(duration) },
        });
        adminToast.success(
          `${user.display_name} is suspended`,
          'Their sessions were revoked and they were emailed.',
        );
      } else if (id === 'ban') {
        await ban.mutateAsync({ id: user.id, vars: code });
        adminToast.success(`${user.display_name} is banned`);
      } else if (id === 'unsuspend') {
        await unsuspend.mutateAsync({ id: user.id, vars: code });
        adminToast.success(`Access restored for ${user.display_name}`);
      } else if (id === 'reset') {
        await reset.mutateAsync(user.id);
        adminToast.success('Password reset email queued', user.email);
      } else {
        const session = await impersonate.mutateAsync(user.id);
        startImpersonationHandoff(session);
        adminToast.info(
          'Read-only session opened',
          'It ends automatically when the token expires.',
        );
      }
      close();
    } catch (error) {
      if (error instanceof HandoffError) adminToast.error(error.message);
      // API failures stay visible inside the dialog through `errorMessage`.
    }
  };

  const mutations = { suspend, ban, unsuspend, reset, impersonate };
  const current = active ? mutations[active] : null;
  const needsCode = active === 'suspend' || active === 'ban' || active === 'unsuspend';
  const label = actions.find((action) => action.id === active)?.label ?? '';

  const codeField = needsCode ? (
    <div className="space-y-3">
      <Select
        label="Reason code"
        value={reasonCode || undefined}
        onValueChange={setReasonCode}
        options={active === 'unsuspend' ? RESTORE_REASON_OPTIONS : SANCTION_REASON_OPTIONS}
        placeholder="Choose a reason"
      />
      {active === 'suspend' ? (
        <Select
          label="Duration"
          value={duration}
          onValueChange={setDuration}
          options={SUSPEND_DURATION_OPTIONS}
        />
      ) : null}
    </div>
  ) : null;

  const copy: Record<ActionId, { title: string; description: string; confirm: string }> = {
    suspend: {
      title: `Suspend ${user.display_name}?`,
      description: 'Their sessions are revoked and they get an email with the reason and end date.',
      confirm: 'Suspend user',
    },
    ban: {
      title: `Ban ${user.display_name}?`,
      description: 'This revokes every session and blocks sign-in. They are notified by email.',
      confirm: 'Ban user',
    },
    unsuspend: {
      title: `${label} for ${user.display_name}?`,
      description: 'They can sign in again straight away.',
      confirm: label || 'Restore access',
    },
    reset: {
      title: 'Send a password reset email?',
      description: `We will email a reset link to ${user.email}.`,
      confirm: 'Send reset email',
    },
    impersonate: {
      title: `View the app as ${user.display_name}?`,
      description:
        'Opens the learner app in a new tab in read-only mode with an impersonation banner. The session is recorded in the audit log and expires on its own.',
      confirm: 'Open read-only session',
    },
  };

  const trigger =
    layout === 'menu' ? (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton
            label={`Actions for ${user.display_name}`}
            icon={<MoreHorizontal aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />}
            onClick={(event) => event.stopPropagation()}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
          <DropdownMenuItem onSelect={() => navigate(`/users/${user.id}`)}>
            <Eye aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            View
          </DropdownMenuItem>
          {actions.map((action) => (
            <DropdownMenuItem
              key={action.id}
              destructive={action.destructive}
              onSelect={() => open(action.id)}
            >
              {action.icon}
              {action.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    ) : (
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <Button
            key={action.id}
            variant={action.destructive ? 'danger' : 'secondary'}
            size="sm"
            onClick={() => open(action.id)}
          >
            {action.icon}
            {action.label}
          </Button>
        ))}
      </div>
    );

  return (
    <>
      {trigger}
      {active ? (
        <ConfirmDialog
          open
          onOpenChange={(next) => (next ? undefined : close())}
          title={copy[active].title}
          description={copy[active].description}
          confirmLabel={copy[active].confirm}
          variant={active === 'suspend' || active === 'ban' ? 'danger' : 'primary'}
          confirmationText={active === 'ban' ? user.handle : undefined}
          requireReason={needsCode}
          reasonLabel="Note (saved to the audit log)"
          confirmDisabled={needsCode && !reasonCode}
          loading={current?.isPending}
          errorMessage={current?.error ? adminErrorMessage(current.error) : undefined}
          onConfirm={({ reason }) => run(active, reason)}
        >
          {codeField}
        </ConfirmDialog>
      ) : null}
    </>
  );
}
