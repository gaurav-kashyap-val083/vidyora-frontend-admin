import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

const EMPTY_DRAFT = { handle: '', reason: '' };

export function ReservedHandleForm() {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const create = useMutation({
    mutationFn: () =>
      adminPanelApi.createReservedHandle({
        handle: draft.handle.trim().toLowerCase(),
        reason: draft.reason.trim() || undefined,
      }),
    onSuccess: () => {
      setDraft(EMPTY_DRAFT);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'taxonomy', 'handles'] });
    },
  });
  const error = getErrorMessage(create.error);

  return (
    <form
      className="space-y-2 rounded-xl border border-line bg-surface p-4 shadow-xs"
      onSubmit={(event) => {
        event.preventDefault();
        create.mutate();
      }}
    >
      {error ? <Alert variant="error">{error}</Alert> : null}
      <div className="flex flex-wrap items-end gap-3">
        <Input
          label="Handle to reserve"
          placeholder="admin"
          required
          minLength={3}
          maxLength={30}
          pattern="[A-Za-z0-9._]{3,30}"
          title="3–30 letters, digits, dots, or underscores"
          containerClassName="w-56"
          value={draft.handle}
          onChange={(event) => setDraft((prev) => ({ ...prev, handle: event.target.value }))}
        />
        <Input
          label="Reason (optional)"
          maxLength={100}
          containerClassName="min-w-[220px] flex-1"
          value={draft.reason}
          onChange={(event) => setDraft((prev) => ({ ...prev, reason: event.target.value }))}
        />
        <Button type="submit" loading={create.isPending}>
          Reserve handle
        </Button>
      </div>
    </form>
  );
}
