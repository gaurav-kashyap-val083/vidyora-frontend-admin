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
    <SelectField label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">Select a tag</option>
      {tags.map((tag) => (
        <option key={tag.id} value={tag.id}>
          {tag.slug} — {tag.name} ({tag.usage_count})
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
    <div className="grid gap-6 lg:grid-cols-[minmax(0,520px)_1fr]">
      {canWrite ? (
        <section className="space-y-4 rounded-xl border border-line bg-surface p-5 shadow-xs">
          <div>
            <h2 className="text-sm font-semibold text-fg">Merge tags</h2>
            <p className="mt-1 text-xs text-fg-muted">
              Every video and course using the first tag moves to the second, then the first tag is
              retired. This can&apos;t be undone.
            </p>
          </div>

          <div className="space-y-3">
            <TagSelect
              label="Tag to merge (slug)"
              tags={list}
              value={sourceId}
              onChange={setSourceId}
            />
            <TagSelect
              label="Merge into (slug)"
              tags={list}
              value={targetId}
              onChange={setTargetId}
            />
          </div>

          <Button
            disabled={!source || !target || source.id === target.id}
            onClick={() => {
              merge.reset();
              setConfirming(true);
            }}
          >
            Review merge
          </Button>
        </section>
      ) : null}

      <section className="space-y-3 rounded-xl border border-line bg-surface p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-fg">Available tags</h2>
          <Input
            label="Search tags"
            hideLabel
            type="search"
            placeholder="Filter tags..."
            containerClassName="w-56"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        {error ? <Alert variant="error">{error}</Alert> : null}
        {tags.isPending ? <p className="text-sm text-fg-muted">Loading tags...</p> : null}
        {tags.data?.length === 0 ? (
          <p className="py-6 text-center text-xs text-fg-muted">No tags found.</p>
        ) : null}
        <ul className="flex flex-wrap gap-2 text-xs">
          {list.map((tag) => (
            <li
              key={tag.id}
              className="rounded-full border border-line bg-surface-2/60 px-3 py-1 font-medium text-fg"
            >
              <span>{tag.slug}</span>
              <span className="ml-1.5 text-fg-muted">· {tag.usage_count}</span>
            </li>
          ))}
        </ul>
      </section>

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
    </div>
  );
}
