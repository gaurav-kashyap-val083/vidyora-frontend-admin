import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { TextAreaField } from '@/components/layout/FormFields';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { DialogFooter } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { adminToast } from '@/components/ui/adminToast';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

const EMPTY_DRAFT = { title: '', body: '', delivery: 'banner' as 'banner' | 'email' };

export function AnnouncementForm({ onClose }: { onClose?: () => void }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const create = useMutation({
    mutationFn: () =>
      adminPanelApi.createAnnouncement({
        title: draft.title.trim(),
        body: draft.body.trim(),
        delivery: draft.delivery,
      }),
    onSuccess: () => {
      setDraft(EMPTY_DRAFT);
      adminToast.success('Draft saved');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'announcements'] });
      onClose?.();
    },
    onError: (error) => {
      adminToast.error('Could not save draft', getErrorMessage(error) ?? undefined);
    },
  });
  const error = getErrorMessage(create.error);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        create.mutate();
      }}
    >
      {error ? <Alert variant="error">{error}</Alert> : null}
      <Input
        label="Title"
        required
        maxLength={150}
        value={draft.title}
        onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))}
      />
      <TextAreaField
        label="Message"
        required
        maxLength={20000}
        value={draft.body}
        onChange={(event) => setDraft((prev) => ({ ...prev, body: event.target.value }))}
      />

      <fieldset className="space-y-2.5">
        <legend className="text-xs font-medium text-fg">How should it reach people?</legend>
        <label className="flex cursor-pointer items-start gap-2.5 text-sm">
          <input
            type="radio"
            name="delivery"
            checked={draft.delivery === 'banner'}
            onChange={() => setDraft((prev) => ({ ...prev, delivery: 'banner' }))}
            className="mt-1"
          />
          <span>
            <span className="block font-medium text-fg">Banner</span>
            <span className="block text-xs text-fg-muted">
              Shown at the top of the app until dismissed.
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-2.5 text-sm">
          <input
            type="radio"
            name="delivery"
            checked={draft.delivery === 'email'}
            onChange={() => setDraft((prev) => ({ ...prev, delivery: 'email' }))}
            className="mt-1"
          />
          <span>
            <span className="block font-medium text-fg">Email</span>
            <span className="block text-xs text-fg-muted">Sent in batches to each recipient.</span>
          </span>
        </label>
      </fieldset>

      <DialogFooter>
        {onClose ? (
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        ) : null}
        <Button
          type="submit"
          loading={create.isPending}
          disabled={!draft.title.trim() || !draft.body.trim()}
        >
          Save draft
        </Button>
      </DialogFooter>
    </form>
  );
}
