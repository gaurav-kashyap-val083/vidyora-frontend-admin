import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { DialogFooter } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { adminToast } from '@/components/ui/adminToast';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

const EMPTY_DRAFT = { slug: '', name: '' };

export function CategoryCreateForm({ onCreated }: { onCreated?: () => void }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const create = useMutation({
    mutationFn: () =>
      adminPanelApi.createCategory({
        slug: draft.slug.trim().toLowerCase(),
        name: draft.name.trim(),
      }),
    onSuccess: () => {
      setDraft(EMPTY_DRAFT);
      adminToast.success('Category created');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'taxonomy', 'categories'] });
      onCreated?.();
    },
    onError: (error) => {
      adminToast.error('Could not create category', getErrorMessage(error) ?? undefined);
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
        label="Name"
        placeholder="e.g. Programming"
        required
        maxLength={60}
        value={draft.name}
        onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
      />
      <Input
        label="Slug"
        placeholder="e.g. programming"
        hint="Lowercase letters, digits, and single hyphens."
        required
        minLength={2}
        maxLength={70}
        pattern="[a-z0-9]+(-[a-z0-9]+)*"
        title="Lowercase letters, digits, and single hyphens"
        value={draft.slug}
        onChange={(event) => setDraft((prev) => ({ ...prev, slug: event.target.value }))}
      />
      <DialogFooter>
        {onCreated ? (
          <Button variant="secondary" onClick={onCreated}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" loading={create.isPending}>
          Add category
        </Button>
      </DialogFooter>
    </form>
  );
}
