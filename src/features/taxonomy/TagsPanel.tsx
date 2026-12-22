import { useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { adminToast } from '@/components/ui/adminToast';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import { adminTaxonomyApi, useMergeTag, type TagSummary } from '@/lib/api/endpoints/adminTaxonomy';
import { ApiClientError } from '@/lib/api/client';

const SLUG = /^[a-z0-9][a-z0-9-]*$/;

async function lookup(slug: string): Promise<TagSummary> {
  try {
    return await adminTaxonomyApi.tagBySlug(slug);
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      throw new Error(`No tag with the slug "${slug}".`);
    }
    throw new Error(adminErrorMessage(error));
  }
}

export function TagsPanel() {
  const merge = useMergeTag();
  const [from, setFrom] = useState('');
  const [into, setInto] = useState('');
  const [error, setError] = useState<string>();
  const [checking, setChecking] = useState(false);
  const [pair, setPair] = useState<{ source: TagSummary; target: TagSummary } | null>(null);

  const review = async (event: FormEvent) => {
    event.preventDefault();
    const source = from.trim().toLowerCase();
    const target = into.trim().toLowerCase();
    if (!SLUG.test(source) || !SLUG.test(target)) {
      setError('Use tag slugs: lowercase letters, numbers and hyphens.');
      return;
    }
    if (source === target) {
      setError('Pick two different tags.');
      return;
    }
    setError(undefined);
    setChecking(true);
    try {
      const [a, b] = await Promise.all([lookup(source), lookup(target)]);
      setPair({ source: a, target: b });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Something went wrong.');
    } finally {
      setChecking(false);
    }
  };

  const confirm = async () => {
    if (!pair) return;
    try {
      const result = await merge.mutateAsync({
        sourceId: pair.source.id,
        intoTagId: pair.target.id,
      });
      adminToast.success(`Merged into ${result.name}`, `${result.usage_count} items now use it.`);
      setPair(null);
      setFrom('');
      setInto('');
    } catch {
      // Shown in the dialog.
    }
  };

  return (
    <section
      aria-labelledby="merge-heading"
      className="max-w-xl space-y-4 rounded-xl border border-line bg-surface p-4"
    >
      <div>
        <h2 id="merge-heading" className="font-display text-base font-semibold text-fg">
          Merge tags
        </h2>
        <p className="text-sm text-fg-muted">
          Every video and course using the first tag moves to the second, then the first tag is
          retired. This can't be undone.
        </p>
      </div>
      <form onSubmit={review} noValidate className="space-y-3">
        <Input
          label="Tag to merge (slug)"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          placeholder="js"
          required
        />
        <Input
          label="Merge into (slug)"
          value={into}
          onChange={(e) => setInto(e.target.value)}
          placeholder="javascript"
          required
          error={error}
        />
        <Button type="submit" loading={checking} disabled={!from.trim() || !into.trim()}>
          Review merge
        </Button>
      </form>
      <ConfirmDialog
        open={pair !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPair(null);
            merge.reset();
          }
        }}
        title="Merge these tags?"
        description={
          pair
            ? `"${pair.source.name}" (${pair.source.usage_count} uses) will be merged into "${pair.target.name}" (${pair.target.usage_count} uses).`
            : ''
        }
        confirmLabel="Merge tags"
        confirmationText={pair?.source.slug}
        loading={merge.isPending}
        errorMessage={merge.error ? adminErrorMessage(merge.error) : undefined}
        onConfirm={confirm}
      />
    </section>
  );
}
