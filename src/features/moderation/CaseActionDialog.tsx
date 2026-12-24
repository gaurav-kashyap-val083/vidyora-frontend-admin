import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { SelectField, TextAreaField } from '@/components/layout/FormFields';
import { Input } from '@/components/ui/Input';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { adminPanelApi, type ModerationCase } from '@/lib/api/endpoints/adminPanel';
import { hasStaffPermission } from '@/lib/auth/permissions';
import { getErrorMessage } from '@/lib/utils/format';

interface ActionOption {
  value: string;
  label: string;
  target?: string;
  permission?: string;
}

const ACTIONS: ActionOption[] = [
  { value: 'dismiss', label: 'Dismiss' },
  { value: 'hide', label: 'Hide' },
  { value: 'remove', label: 'Remove' },
  { value: 'restore', label: 'Restore' },
  { value: 'age_restrict', label: 'Age restrict' },
  { value: 'strike', label: 'Strike channel', target: 'channel' },
  {
    value: 'suspend_channel',
    label: 'Suspend channel',
    target: 'channel',
    permission: 'channels.suspend',
  },
  { value: 'suspend_user', label: 'Suspend user', target: 'user', permission: 'users.suspend' },
  { value: 'ban_user', label: 'Ban user', target: 'user', permission: 'users.ban' },
];

export function CaseActionDialog({
  moderationCase,
  onClose,
}: {
  moderationCase: ModerationCase;
  onClose: () => void;
}) {
  const { data: me } = useAdminMe();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState({ action: 'dismiss', reasonCode: '', note: '' });
  const options = ACTIONS.filter(
    (option) =>
      (!option.target || option.target === moderationCase.target_type) &&
      (!option.permission || hasStaffPermission(me, option.permission)),
  );
  const submit = useMutation({
    mutationFn: () =>
      adminPanelApi.moderationAction(moderationCase.id, {
        action: draft.action,
        reason_code: draft.reasonCode.trim(),
        note: draft.note.trim() || null,
      }),
    onSuccess: () => {
      onClose();
      void queryClient.invalidateQueries({ queryKey: ['admin', 'moderation'] });
    },
  });
  const reasonValid = draft.reasonCode.trim().length >= 2;

  return (
    <ConfirmDialog
      open
      title="Resolve case"
      description={`Apply an action to this ${moderationCase.target_type}. The case is resolved afterwards.`}
      confirmLabel="Apply action"
      danger={draft.action !== 'dismiss' && draft.action !== 'restore'}
      pending={submit.isPending}
      error={getErrorMessage(submit.error)}
      onClose={onClose}
      onConfirm={() => {
        if (reasonValid) submit.mutate();
      }}
    >
      <SelectField
        label="Action"
        value={draft.action}
        onChange={(event) => setDraft((prev) => ({ ...prev, action: event.target.value }))}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </SelectField>
      <Input
        label="Reason code"
        hint="Required, 2–40 characters (for example: spam)."
        required
        minLength={2}
        maxLength={40}
        value={draft.reasonCode}
        onChange={(event) => setDraft((prev) => ({ ...prev, reasonCode: event.target.value }))}
      />
      <TextAreaField
        label="Note (optional)"
        maxLength={2000}
        value={draft.note}
        onChange={(event) => setDraft((prev) => ({ ...prev, note: event.target.value }))}
      />
    </ConfirmDialog>
  );
}
