import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { SelectField, TextAreaField } from '@/components/layout/FormFields';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminToast } from '@/components/ui/adminToast';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

const EMPTY_DRAFT = { title: '', body: '', delivery: 'banner' as 'banner' | 'email' };

export function AnnouncementForm() {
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
    },
    onError: (error) => {
      adminToast.error('Could not save draft', getErrorMessage(error) ?? undefined);
    },
  });
  const error = getErrorMessage(create.error);

  return (
    <form
      className="space-y-3 rounded-xl border border-line bg-surface p-5 shadow-xs"
      onSubmit={(event) => {
        event.preventDefault();
        create.mutate();
      }}
    >
      <h2 className="text-sm font-semibold text-fg">New announcement</h2>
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
      <SelectField
        label="Delivery"
        className="w-48"
        value={draft.delivery}
        onChange={(event) =>
          setDraft((prev) => ({ ...prev, delivery: event.target.value as 'banner' | 'email' }))
        }
      >
        <option value="banner">Banner</option>
        <option value="email">Email</option>
      </SelectField>
      <Button
        type="submit"
        loading={create.isPending}
        disabled={!draft.title.trim() || !draft.body.trim()}
      >
        Save draft
      </Button>
    </form>
  );
}
