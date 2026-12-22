import { BadgeCheck, BadgeX, MoreHorizontal, PauseCircle, PlayCircle } from 'lucide-react';
import { useState } from 'react';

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
import { RESTORE_REASON_OPTIONS, SANCTION_REASON_OPTIONS } from '@/lib/admin/reasonCodes';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import {
  useSuspendChannel,
  useVerifyChannel,
  type AdminChannelRow,
} from '@/lib/api/endpoints/adminChannels';
import { hasAnyRole, useAdminRole } from '@/lib/roles';

export type ChannelActionTarget = Pick<AdminChannelRow, 'id' | 'name' | 'status' | 'is_verified'>;
type ActionId = 'verify' | 'unverify' | 'suspend' | 'restore';

const ALLOWED = ['moderator', 'super_admin'] as const;

export function ChannelActions({
  channel,
  layout = 'menu',
}: {
  channel: ChannelActionTarget;
  layout?: 'menu' | 'buttons';
}) {
  const role = useAdminRole();
  const verify = useVerifyChannel();
  const suspend = useSuspendChannel();
  const [active, setActive] = useState<ActionId | null>(null);
  const [reasonCode, setReasonCode] = useState('');

  if (!hasAnyRole(role, ALLOWED) || channel.status === 'deleted') return null;

  const actions: { id: ActionId; label: string; destructive?: boolean; icon: typeof BadgeCheck }[] =
    [
      channel.is_verified
        ? { id: 'unverify', label: 'Remove verification', icon: BadgeX }
        : { id: 'verify', label: 'Verify channel', icon: BadgeCheck },
      channel.status === 'suspended'
        ? { id: 'restore', label: 'Restore channel', icon: PlayCircle }
        : { id: 'suspend', label: 'Suspend channel', destructive: true, icon: PauseCircle },
    ];

  const open = (id: ActionId) => {
    setReasonCode('');
    setActive(id);
  };
  const close = () => {
    setActive(null);
    verify.reset();
    suspend.reset();
  };

  const run = async (note: string) => {
    try {
      if (active === 'verify' || active === 'unverify') {
        await verify.mutateAsync({ id: channel.id, verified: active === 'verify' });
        adminToast.success(
          active === 'verify'
            ? `${channel.name} is verified`
            : `Verification removed from ${channel.name}`,
        );
      } else if (active === 'suspend' || active === 'restore') {
        await suspend.mutateAsync({
          id: channel.id,
          body: { suspended: active === 'suspend', reason_code: reasonCode, note },
        });
        adminToast.success(
          active === 'suspend' ? `${channel.name} is suspended` : `${channel.name} is live again`,
        );
      }
      close();
    } catch {
      // The failure is shown inside the dialog.
    }
  };

  const needsCode = active === 'suspend' || active === 'restore';
  const current = active === 'verify' || active === 'unverify' ? verify : suspend;
  const copy: Record<ActionId, { title: string; description: string; confirm: string }> = {
    verify: {
      title: `Verify ${channel.name}?`,
      description: 'A verified badge shows next to the channel name everywhere.',
      confirm: 'Verify channel',
    },
    unverify: {
      title: `Remove verification from ${channel.name}?`,
      description: 'The verified badge disappears right away.',
      confirm: 'Remove verification',
    },
    suspend: {
      title: `Suspend ${channel.name}?`,
      description: 'Everything on the channel is unpublished until you restore it.',
      confirm: 'Suspend channel',
    },
    restore: {
      title: `Restore ${channel.name}?`,
      description: 'The channel and its content go back to how they were before the suspension.',
      confirm: 'Restore channel',
    },
  };

  const trigger =
    layout === 'menu' ? (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton
            label={`Actions for ${channel.name}`}
            icon={<MoreHorizontal aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />}
            onClick={(event) => event.stopPropagation()}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
          {actions.map(({ id, label, destructive, icon: Icon }) => (
            <DropdownMenuItem key={id} destructive={destructive} onSelect={() => open(id)}>
              <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    ) : (
      <div className="flex flex-wrap gap-2">
        {actions.map(({ id, label, destructive, icon: Icon }) => (
          <Button
            key={id}
            size="sm"
            variant={destructive ? 'danger' : 'secondary'}
            onClick={() => open(id)}
          >
            <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            {label}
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
          variant={active === 'suspend' ? 'danger' : 'primary'}
          requireReason={needsCode}
          reasonLabel="Note (saved to the audit log)"
          confirmDisabled={needsCode && !reasonCode}
          loading={current.isPending}
          errorMessage={current.error ? adminErrorMessage(current.error) : undefined}
          onConfirm={({ reason }) => run(reason)}
        >
          {needsCode ? (
            <Select
              label="Reason code"
              value={reasonCode || undefined}
              onValueChange={setReasonCode}
              options={active === 'restore' ? RESTORE_REASON_OPTIONS : SANCTION_REASON_OPTIONS}
              placeholder="Choose a reason"
            />
          ) : null}
        </ConfirmDialog>
      ) : null}
    </>
  );
}
