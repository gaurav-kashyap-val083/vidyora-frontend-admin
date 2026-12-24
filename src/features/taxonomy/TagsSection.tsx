import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { SelectField } from '@/components/layout/FormFields';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminPanelApi, type Tag } from '@/lib/api/endpoints/adminPanel';
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { getErrorMessage } from '@/lib/utils/format';

function TagSelect({
  label,
  tags,
  value,
  onChange,
}: {
  label: string;
  tags: Tag[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <SelectField
      label={label}
      className="w-56"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">Select a tag</option>
      {tags.map((tag) => (
        <option key={tag.id} value={tag.id}>
          {tag.name} ({tag.usage_count})
        </option>
      ))}
    </SelectField>
  );
}

export function TagsSection({ canWrite }: { canWrite: boolean }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [sourceId, setSourceId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [confirming, setConfirming] = useState(false);
  const q = useDebouncedValue(search.trim());
  const tags = useQuery({
    queryKey: ['admin', 'taxonomy', 'tags', q],
    queryFn: ({ signal }) => adminPanelApi.listTags(q, signal),
  });
  const merge = useMutation({
    mutationFn: () => adminPanelApi.mergeTag(sourceId, targetId),
    onSuccess: () => {
      setConfirming(false);
      setSourceId('');
      setTargetId('');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'taxonomy', 'tags'] });
    },
  });
  const list = tags.data ?? [];
  const source = list.find((tag) => tag.id === sourceId);
  const target = list.find((tag) => tag.id === targetId);
  const error = getErrorMessage(tags.error);

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-fg">Tags</h2>
      {error ? <Alert variant="error">{error}</Alert> : null}
      <Input
        label="Search tags"
        type="search"
        containerClassName="max-w-md"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {tags.isPending ? <p className="text-sm text-fg-muted">Loading tags...</p> : null}
      {tags.data?.length === 0 ? <p className="text-sm text-fg-muted">No tags found.</p> : null}
      <ul className="flex flex-wrap gap-2 text-sm">
        {list.map((tag) => (
          <li key={tag.id} className="rounded-full border border-line bg-surface px-3 py-1">
            {tag.name} <span className="text-fg-muted">· {tag.usage_count}</span>
          </li>
        ))}
      </ul>
      {canWrite ? (
        <div className="flex flex-wrap items-end gap-2">
          <TagSelect label="Merge tag" tags={list} value={sourceId} onChange={setSourceId} />
          <TagSelect label="Into tag" tags={list} value={targetId} onChange={setTargetId} />
          <Button
            variant="secondary"
            disabled={!source || !target || source.id === target.id}
            onClick={() => {
              merge.reset();
              setConfirming(true);
            }}
          >
            Merge
          </Button>
        </div>
      ) : null}
      <ConfirmDialog
        open={confirming}
        title="Merge tags"
        description={`Merge "${source?.name ?? ''}" into "${target?.name ?? ''}"? This cannot be undone.`}
        confirmLabel="Merge tags"
        danger
        pending={merge.isPending}
        error={getErrorMessage(merge.error)}
        onClose={() => setConfirming(false)}
        onConfirm={() => merge.mutate()}
      />
    </section>
  );
}
