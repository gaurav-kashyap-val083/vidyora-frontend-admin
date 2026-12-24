import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminPanelApi, type SiteSettings } from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

export function MaintenanceSection({
  settings,
  canWrite,
}: {
  settings: SiteSettings;
  canWrite: boolean;
}) {
  const queryClient = useQueryClient();
  const [enabled, setEnabled] = useState(settings.maintenance_mode);
  const [message, setMessage] = useState(settings.maintenance_message ?? '');
  const [confirming, setConfirming] = useState(false);
  const save = useMutation({
    // The API ignores null fields, so an empty string is how the message gets cleared.
    mutationFn: () =>
      adminPanelApi.patchSettings({
        maintenance_mode: enabled,
        maintenance_message: message.trim(),
      }),
    onSuccess: (next) => {
      setConfirming(false);
      queryClient.setQueryData(['admin', 'settings'], next);
    },
  });
  const turningOn = enabled && !settings.maintenance_mode;
  const error = getErrorMessage(save.error);

  return (
    <section className="space-y-3 rounded-xl border border-line bg-surface p-5 shadow-xs">
      <h2 className="text-sm font-semibold text-fg">Maintenance mode</h2>
      {error ? <Alert variant="error">{error}</Alert> : null}
      {save.isSuccess ? <Alert variant="success">Settings saved.</Alert> : null}
      <label className="flex items-center gap-2 text-sm text-fg">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-line"
          checked={enabled}
          disabled={!canWrite}
          onChange={(event) => setEnabled(event.target.checked)}
        />
        Enable maintenance mode
      </label>
      <Input
        label="Maintenance message"
        maxLength={500}
        disabled={!canWrite}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
      />
      {canWrite ? (
        <Button
          loading={save.isPending}
          onClick={() => (turningOn ? setConfirming(true) : save.mutate())}
        >
          Save maintenance settings
        </Button>
      ) : null}
      <ConfirmDialog
        open={confirming}
        title="Enable maintenance mode"
        description="Users will see the maintenance banner and writes may be locked."
        confirmLabel="Enable"
        danger
        pending={save.isPending}
        error={error}
        onClose={() => setConfirming(false)}
        onConfirm={() => save.mutate()}
      />
    </section>
  );
}
