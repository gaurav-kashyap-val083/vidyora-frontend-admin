import { zodResolver } from '@/lib/forms/zodResolver';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { adminToast } from '@/components/ui/adminToast';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import {
  useCreateCategory,
  usePatchCategory,
  type CategoryOut,
} from '@/lib/api/endpoints/adminTaxonomy';

const schema = z.object({
  name: z.string().trim().min(1, 'Add a name.').max(60, 'Keep it under 60 characters.'),
  slug: z
    .string()
    .trim()
    .max(70, 'Keep it under 70 characters.')
    .refine(
      (v) => v === '' || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v),
      'Use lowercase letters, numbers and single hyphens.',
    ),
  icon: z.string().trim().max(40, 'Keep it under 40 characters.'),
  color: z
    .string()
    .trim()
    .refine((v) => v === '' || /^#[0-9a-fA-F]{6}$/.test(v), 'Use a hex colour like #6D28D9.'),
});
type FormValues = z.infer<typeof schema>;

export interface CategoryFormDialogProps {
  /** Category being edited, or null when creating. */
  category: CategoryOut | null;
  /** Parent for a new child category; null for a top-level one. */
  parent: CategoryOut | null;
  nextPosition: number;
  onClose: () => void;
}

export function CategoryFormDialog({
  category,
  parent,
  nextPosition,
  onClose,
}: CategoryFormDialogProps) {
  const create = useCreateCategory();
  const patch = usePatchCategory();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: category?.name ?? '',
      slug: category?.slug ?? '',
      icon: category?.icon ?? '',
      color: category?.color ?? '',
    },
  });
  const saving = create.isPending || patch.isPending;
  const error = create.error ?? patch.error;

  const submit = form.handleSubmit(async (values) => {
    try {
      if (category) {
        // Send only what changed so an empty field never wipes a stored value by accident.
        const changed = {
          name: values.name !== category.name ? values.name : undefined,
          slug: values.slug && values.slug !== category.slug ? values.slug : undefined,
          icon: values.icon && values.icon !== (category.icon ?? '') ? values.icon : undefined,
          color: values.color && values.color !== (category.color ?? '') ? values.color : undefined,
        };
        await patch.mutateAsync({ id: category.id, body: changed });
      } else {
        await create.mutateAsync({
          name: values.name,
          slug: values.slug || null,
          icon: values.icon || null,
          color: values.color || null,
          is_active: true,
          parent_id: parent?.id ?? null,
          position: nextPosition,
        });
      }
      adminToast.success(category ? 'Category saved' : 'Category added');
      onClose();
    } catch {
      // Shown in the dialog.
    }
  });

  const title = category
    ? `Edit ${category.name}`
    : parent
      ? `Add a subcategory to ${parent.name}`
      : 'Add a category';

  return (
    <Dialog open onOpenChange={(open) => (open || saving ? undefined : onClose())}>
      <DialogContent size="sm">
        <form onSubmit={submit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              Learners see the name. The slug is part of the public address.
            </DialogDescription>
          </DialogHeader>
          <Input
            label="Name"
            {...form.register('name')}
            error={form.formState.errors.name?.message}
            required
          />
          <Input
            label="Slug"
            hint="Leave empty to generate it from the name."
            {...form.register('slug')}
            error={form.formState.errors.slug?.message}
          />
          <Input
            label="Icon"
            hint="A lucide icon name, for example music."
            {...form.register('icon')}
            error={form.formState.errors.icon?.message}
          />
          <Input
            label="Colour"
            hint="Hex, for example #6D28D9."
            {...form.register('color')}
            error={form.formState.errors.color?.message}
          />
          {error ? (
            <p role="alert" className="text-xs text-danger-600 dark:text-danger-100">
              {adminErrorMessage(error)}
            </p>
          ) : null}
          <DialogFooter>
            <Button variant="secondary" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {category ? 'Save category' : 'Add category'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
