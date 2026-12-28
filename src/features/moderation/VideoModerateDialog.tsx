import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { SelectField, TextAreaField } from '@/components/layout/FormFields';
import { Input } from '@/components/ui/Input';
import {
  adminPanelApi,
  type AdminVideo,
  type AdminVideoModerateAction,
} from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

const ACTIONS: { value: AdminVideoModerateAction; label: string }[] = [
  { value: 'hide', label: 'Hide' },
  { value: 'remove', label: 'Remove' },
  { value: 'restore', label: 'Restore' },
  { value: 'age_restrict', label: 'Age restrict' },
];

export function VideoModerateDialog({
  video,
  onClose,
}: {
  video: AdminVideo;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState({
    action: 'hide' as AdminVideoModerateAction,
    reasonCode: '',
    note: '',
  });
  const submit = useMutation({
    mutationFn: () =>
      adminPanelApi.moderateAdminVideo(video.id, {
        action: draft.action,
        reason_code: draft.reasonCode.trim(),
        note: draft.note.trim() || null,
      }),
    onSuccess: () => {
      onClose();
      void queryClient.invalidateQueries({ queryKey: ['admin', 'videos'] });
    },
  });
  const reasonValid = draft.reasonCode.trim().length >= 2;

  return (
    <ConfirmDialog
      open
      title="Moderate video"
      description={`Apply an action to ${video.title}. A reason code is required.`}
      confirmLabel="Apply action"
      danger={draft.action !== 'restore'}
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
        onChange={(event) =>
          setDraft((prev) => ({
            ...prev,
            action: event.target.value as AdminVideoModerateAction,
          }))
        }
      >
        {ACTIONS.map((option) => (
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
