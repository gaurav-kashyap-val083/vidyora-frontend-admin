import { ArrowDown, ArrowUp, FolderTree, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';

import { ApiErrorState } from '@/components/data/ApiErrorState';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Skeleton } from '@/components/ui/Skeleton';
import { Switch } from '@/components/ui/Switch';
import { adminToast } from '@/components/ui/adminToast';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import {
  useAdminCategories,
  usePatchCategory,
  useReorderCategories,
  type CategoryOut,
} from '@/lib/api/endpoints/adminTaxonomy';

import { CategoryFormDialog } from './CategoryFormDialog';

interface FormState {
  category: CategoryOut | null;
  parent: CategoryOut | null;
}

function nextPosition(siblings: CategoryOut[]): number {
  return siblings.reduce((max, item) => Math.max(max, item.position), -1) + 1;
}

export function CategoriesPanel() {
  const query = useAdminCategories();
  const reorder = useReorderCategories();
  const patch = usePatchCategory();
  const [form, setForm] = useState<FormState | null>(null);
  const [deactivate, setDeactivate] = useState<CategoryOut | null>(null);

  if (query.isPending) {
    return (
      <div className="space-y-2" aria-busy="true">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }
  if (query.error) {
    return (
      <ApiErrorState
        error={query.error}
        title="Couldn't load categories"
        onRetry={() => void query.refetch()}
      />
    );
  }

  const roots = [...query.data].sort((a, b) => a.position - b.position);

  const move = async (siblings: CategoryOut[], index: number, delta: -1 | 1) => {
    const next = [...siblings];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    try {
      await reorder.mutateAsync(next.map((item, position) => ({ id: item.id, position })));
    } catch (error) {
      adminToast.error("Couldn't reorder categories", adminErrorMessage(error));
    }
  };

  const setActive = async (category: CategoryOut, isActive: boolean) => {
    try {
      await patch.mutateAsync({ id: category.id, body: { is_active: isActive } });
      adminToast.success(
        isActive ? `${category.name} is active` : `${category.name} is hidden from new uploads`,
      );
      setDeactivate(null);
    } catch (error) {
      adminToast.error("Couldn't update the category", adminErrorMessage(error));
    }
  };

  const renderRow = (
    category: CategoryOut,
    siblings: CategoryOut[],
    index: number,
    isChild: boolean,
  ) => (
    <li key={category.id}>
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <span
          aria-hidden="true"
          className="h-4 w-4 shrink-0 rounded-full border border-line bg-surface-2"
          style={category.color ? { backgroundColor: category.color } : undefined}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-fg">{category.name}</p>
          <p className="truncate font-mono text-xs text-fg-muted">{category.slug}</p>
        </div>
        <Switch
          label={category.is_active ? 'Active' : 'Inactive'}
          checked={category.is_active}
          disabled={patch.isPending}
          onCheckedChange={(checked) =>
            checked ? void setActive(category, true) : setDeactivate(category)
          }
          aria-label={`${category.name} active`}
        />
        <div className="flex items-center">
          <IconButton
            label={`Move ${category.name} up`}
            disabled={index === 0 || reorder.isPending}
            onClick={() => void move(siblings, index, -1)}
            icon={<ArrowUp aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />}
          />
          <IconButton
            label={`Move ${category.name} down`}
            disabled={index === siblings.length - 1 || reorder.isPending}
            onClick={() => void move(siblings, index, 1)}
            icon={<ArrowDown aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />}
          />
          <IconButton
            label={`Edit ${category.name}`}
            onClick={() => setForm({ category, parent: null })}
            icon={<Pencil aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />}
          />
          {isChild ? null : (
            <IconButton
              label={`Add a subcategory to ${category.name}`}
              onClick={() => setForm({ category: null, parent: category })}
              icon={<Plus aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />}
            />
          )}
        </div>
      </div>
      {category.children && category.children.length > 0 ? (
        <ul className="ml-6 divide-y divide-line border-l border-line">
          {[...category.children]
            .sort((a, b) => a.position - b.position)
            .map((child, childIndex, children) => renderRow(child, children, childIndex, true))}
        </ul>
      ) : null}
    </li>
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setForm({ category: null, parent: null })}>
          <Plus aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          Add category
        </Button>
      </div>
      {roots.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface">
          <EmptyState
            headingLevel="h3"
            icon={<FolderTree className="h-6 w-6" strokeWidth={1.75} />}
            title="No categories yet"
            description="Add the first category so creators can file their content."
            action={{
              label: 'Add category',
              onClick: () => setForm({ category: null, parent: null }),
            }}
          />
        </div>
      ) : (
        <ul
          className="divide-y divide-line rounded-xl border border-line bg-surface"
          aria-label="Categories"
        >
          {roots.map((category, index) => renderRow(category, roots, index, false))}
        </ul>
      )}
      {form ? (
        <CategoryFormDialog
          category={form.category}
          parent={form.parent}
          nextPosition={nextPosition(form.parent ? (form.parent.children ?? []) : roots)}
          onClose={() => setForm(null)}
        />
      ) : null}
      <ConfirmDialog
        open={deactivate !== null}
        onOpenChange={(open) => (open ? undefined : setDeactivate(null))}
        title={`Deactivate ${deactivate?.name ?? ''}?`}
        description="Creators can't pick it for new uploads. Existing content keeps its category."
        confirmLabel="Deactivate"
        requireReason={false}
        loading={patch.isPending}
        onConfirm={() => (deactivate ? setActive(deactivate, false) : undefined)}
      />
    </div>
  );
}
