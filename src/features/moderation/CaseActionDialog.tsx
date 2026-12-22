import { useState } from 'react';

import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Select } from '@/components/ui/Select';
import { adminToast } from '@/components/ui/adminToast';
import { RESTORE_REASON_OPTIONS, SANCTION_REASON_OPTIONS } from '@/lib/admin/reasonCodes';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import { useCaseAction, type CaseAction, type CaseRow } from '@/lib/api/endpoints/adminModeration';

import { CASE_ACTION_LABEL, DESTRUCTIVE_ACTIONS } from './caseActions';

export interface CaseActionDialogProps {
  row: CaseRow;
  action: CaseAction;
  onClose: () => void;
}

export function CaseActionDialog({ row, action, onClose }: CaseActionDialogProps) {
  const mutation = useCaseAction();
  const [reasonCode, setReasonCode] = useState('');
  const label = CASE_ACTION_LABEL[action];
  const target = row.target_label ?? row.target_id;

  const submit = async (note: string) => {
    try {
      const result = await mutation.mutateAsync({
        id: row.id,
        body: { action, reason_code: reasonCode, note },
      });
      adminToast.success(`${label} done`, 'Reporters will be told the outcome.');
      if (result.channel_auto_suspended) {
        adminToast.warning('Channel suspended automatically', 'It reached the strike limit.');
      }
      onClose();
    } catch {
      // Shown inside the dialog.
    }
  };

  return (
    <ConfirmDialog
      open
      onOpenChange={(next) => (next ? undefined : onClose())}
      title={`${label}: ${target}?`}
      description={
        action === 'dismiss'
          ? 'Closes the case without action. Reporters are told no action was taken.'
          : 'This is recorded in the audit log and the reporters are notified of the outcome.'
      }
      confirmLabel={label}
      variant={DESTRUCTIVE_ACTIONS.has(action) ? 'danger' : 'primary'}
      reasonLabel="Note (saved to the audit log)"
      confirmDisabled={!reasonCode}
      loading={mutation.isPending}
      errorMessage={mutation.error ? adminErrorMessage(mutation.error) : undefined}
      onConfirm={({ reason }) => submit(reason)}
    >
      <Select
        label="Reason code"
        value={reasonCode || undefined}
        onValueChange={setReasonCode}
        options={action === 'restore' ? RESTORE_REASON_OPTIONS : SANCTION_REASON_OPTIONS}
        placeholder="Choose a reason"
      />
    </ConfirmDialog>
  );
}
