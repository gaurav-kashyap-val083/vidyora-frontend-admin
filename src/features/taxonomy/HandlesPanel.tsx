import type { ColumnDef } from '@tanstack/react-table';
import { AtSign, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { zodResolver } from '@/lib/forms/zodResolver';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { tableError } from '@/components/data/tableError';
import { DataTable } from '@/components/data/DataTable';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Input } from '@/components/ui/Input';
import { SearchInput } from '@/components/ui/SearchInput';
import { adminToast } from '@/components/ui/adminToast';
import { formatDate } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import {
  useAddReservedHandle,
  useRemoveReservedHandle,
  useReservedHandles,
  type ReservedHandleOut,
} from '@/lib/api/endpoints/adminTaxonomy';

const PAGE_SIZE = 25;
const schema = z.object({
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._]{1,30}$/, 'Use 1-30 lowercase letters, numbers, dots or underscores.'),
  reason: z.string().trim().max(100, 'Keep it under 100 characters.'),
});
type FormValues = z.infer<typeof schema>;

export function HandlesPanel() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const query = useReservedHandles({ q: q || undefined, page, page_size: PAGE_SIZE });
  const add = useAddReservedHandle();
  const remove = useRemoveReservedHandle();
  const [toRemove, setToRemove] = useState<ReservedHandleOut | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { handle: '', reason: '' },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await add.mutateAsync({ handle: values.handle, reason: values.reason || null });
      adminToast.success(`@${values.handle} is reserved`);
      form.reset();
    } catch (error) {
      form.setError('handle', { message: adminErrorMessage(error) });
    }
  });

  const columns = useMemo<ColumnDef<ReservedHandleOut>[]>(
    () => [
      {
        id: 'handle',
        header: 'Handle',
        cell: ({ row }) => <span className="font-mono">@{row.original.handle}</span>,
      },
      { id: 'reason', header: 'Reason', cell: ({ row }) => row.original.reason ?? '—' },
      { id: 'added', header: 'Added', cell: ({ row }) => formatDate(row.original.created_at) },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        enableHiding: false,
        cell: ({ row }) => (
          <IconButton
            label={`Release @${row.original.handle}`}
            onClick={() => setToRemove(row.original)}
            icon={<Trash2 aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />}
          />
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-4">
      <form
        onSubmit={submit}
        noValidate
        className="flex flex-wrap items-start gap-3 rounded-xl border border-line bg-surface p-4"
      >
        <Input
          label="Handle to reserve"
          placeholder="admin"
          {...form.register('handle')}
          error={form.formState.errors.handle?.message}
          containerClassName="w-48"
        />
        <Input
          label="Reason (optional)"
          {...form.register('reason')}
          error={form.formState.errors.reason?.message}
          containerClassName="w-64"
        />
        <Button type="submit" loading={add.isPending} className="mt-5">
          Reserve handle
        </Button>
      </form>
      <DataTable
        caption="Reserved handles"
        data={query.data?.items ?? []}
        columns={columns}
        getRowId={(row) => row.handle}
        isLoading={query.isPending}
        enableColumnVisibility={false}
        error={tableError(
          query.error,
          () => void query.refetch(),
          "Couldn't load reserved handles",
        )}
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: query.data?.total ?? 0,
          onPageChange: setPage,
        }}
        emptyState={
          <EmptyState
            headingLevel="h3"
            icon={<AtSign className="h-6 w-6" strokeWidth={1.75} />}
            title="No reserved handles"
            description="Reserve names like admin or support so nobody can take them."
          />
        }
        toolbar={
          <SearchInput
            label="Search handles"
            placeholder="Search handles"
            onSearch={(next) => {
              setQ(next);
              setPage(1);
            }}
            className="w-64"
          />
        }
      />
      <ConfirmDialog
        open={toRemove !== null}
        onOpenChange={(open) => {
          if (!open) {
            setToRemove(null);
            remove.reset();
          }
        }}
        title={`Release @${toRemove?.handle ?? ''}?`}
        description="Anyone can register this handle once it is released."
        confirmLabel="Release handle"
        requireReason={false}
        loading={remove.isPending}
        errorMessage={remove.error ? adminErrorMessage(remove.error) : undefined}
        onConfirm={async () => {
          if (!toRemove) return;
          try {
            await remove.mutateAsync(toRemove.handle);
            adminToast.success(`@${toRemove.handle} released`);
            setToRemove(null);
          } catch {
            // Shown in the dialog.
          }
        }}
      />
    </div>
  );
}
