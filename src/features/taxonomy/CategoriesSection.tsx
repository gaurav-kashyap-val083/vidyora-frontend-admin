import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { Alert } from '@/components/ui/Alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Table, TableBody, TableEmpty } from '@/components/ui/Table';
import { adminToast } from '@/components/ui/adminToast';
import { CategoryCreateForm } from '@/features/taxonomy/CategoryCreateForm';
import { CategoryRow } from '@/features/taxonomy/CategoryRow';
import { adminPanelApi, type AdminCategory } from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

export function CategoriesSection({
  canWrite,
  createOpen = false,
  onCloseCreate,
}: {
  canWrite: boolean;
  createOpen?: boolean;
  onCloseCreate?: () => void;
}) {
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
    <section className="space-y-4">
      {error ? <Alert variant="error">{error}</Alert> : null}
      {categories.isPending ? <p className="text-sm text-fg-muted">Loading categories...</p> : null}

      {categories.data ? (
        <Table>
          <TableBody>
            {categories.data.length === 0 ? (
              <TableEmpty
                colSpan={4}
                title="No categories yet"
                description="Add your first category to organise platform content."
              />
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

      <Dialog
        open={createOpen}
        onOpenChange={(next) => (!next && onCloseCreate ? onCloseCreate() : undefined)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add category</DialogTitle>
            <DialogDescription>
              Create a top-level catalogue category with a URL-friendly slug.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <CategoryCreateForm onCreated={onCloseCreate} />
          </div>
        </DialogContent>
      </Dialog>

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
