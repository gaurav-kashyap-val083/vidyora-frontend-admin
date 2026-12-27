import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { Alert } from '@/components/ui/Alert';
import {
  Table,
  TableBody,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import { CategoryCreateForm } from '@/features/taxonomy/CategoryCreateForm';
import { CategoryRow } from '@/features/taxonomy/CategoryRow';
import { adminToast } from '@/components/ui/adminToast';
import { adminPanelApi, type AdminCategory } from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

export function CategoriesSection({ canWrite }: { canWrite: boolean }) {
  const queryClient = useQueryClient();
  const [deactivating, setDeactivating] = useState<AdminCategory | null>(null);
  const categories = useQuery({
    queryKey: ['admin', 'taxonomy', 'categories'],
    queryFn: ({ signal }) => adminPanelApi.listCategories(signal),
  });
  const patch = useMutation({
    mutationFn: (input: { id: string; name?: string; position?: number; is_active?: boolean }) => {
      const { id, ...body } = input;
      return adminPanelApi.patchCategory(id, body);
    },
    onSuccess: () => {
      setDeactivating(null);
      adminToast.success('Category updated');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'taxonomy', 'categories'] });
    },
    onError: (error) => {
      adminToast.error('Could not update category', getErrorMessage(error) ?? undefined);
    },
  });
  const error = getErrorMessage(categories.error ?? patch.error);

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-fg">Categories</h2>
      {error ? <Alert variant="error">{error}</Alert> : null}
      {canWrite ? <CategoryCreateForm /> : null}
      {categories.isPending ? <p className="text-sm text-fg-muted">Loading categories...</p> : null}
      {categories.data ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Position</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.data.length === 0 ? (
              <TableEmpty colSpan={4} title="No categories yet" />
            ) : null}
            {categories.data.map((category) => (
              <CategoryRow
                key={category.id}
                category={category}
                canWrite={canWrite}
                pending={patch.isPending}
                onSave={(changes) => patch.mutate({ id: category.id, ...changes })}
                onToggle={() =>
                  category.is_active
                    ? setDeactivating(category)
                    : patch.mutate({ id: category.id, is_active: true })
                }
              />
            ))}
          </TableBody>
        </Table>
      ) : null}
      <ConfirmDialog
        open={deactivating !== null}
        title="Deactivate category"
        description={`Deactivate ${deactivating?.name ?? 'this category'}? You can reactivate it later.`}
        confirmLabel="Deactivate"
        danger
        pending={patch.isPending}
        error={getErrorMessage(patch.error)}
        onClose={() => setDeactivating(null)}
        onConfirm={() => {
          if (deactivating) patch.mutate({ id: deactivating.id, is_active: false });
        }}
      />
    </section>
  );
}
