import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ReservedHandleForm } from '@/features/taxonomy/ReservedHandleForm';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

export function ReservedHandlesSection({ canWrite }: { canWrite: boolean }) {
  const queryClient = useQueryClient();
  const [removing, setRemoving] = useState<string | null>(null);
  const handles = useQuery({
    queryKey: ['admin', 'taxonomy', 'handles'],
    queryFn: ({ signal }) => adminPanelApi.listReservedHandles(signal),
  });
  const remove = useMutation({
    mutationFn: (handle: string) => adminPanelApi.deleteReservedHandle(handle),
    onSuccess: () => {
      setRemoving(null);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'taxonomy', 'handles'] });
    },
  });
  const error = getErrorMessage(handles.error);

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-fg">Reserved handles</h2>
      {error ? <Alert variant="error">{error}</Alert> : null}
      {canWrite ? <ReservedHandleForm /> : null}
      {handles.isPending ? <p className="text-sm text-fg-muted">Loading handles...</p> : null}
      {handles.data?.length === 0 ? (
        <p className="text-sm text-fg-muted">No reserved handles.</p>
      ) : null}
      <ul className="max-h-96 space-y-2 overflow-y-auto">
        {handles.data?.map((row) => (
          <li
            key={row.handle}
            className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface px-3 py-2 text-sm"
          >
            <span>
              <span className="font-medium text-fg">@{row.handle}</span>
              {row.reason ? <span className="ml-2 text-fg-muted">{row.reason}</span> : null}
            </span>
            {canWrite ? (
              <Button
                size="sm"
                variant="ghost"
                aria-label={`Remove ${row.handle}`}
                onClick={() => {
                  remove.reset();
                  setRemoving(row.handle);
                }}
              >
                Remove
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={removing !== null}
        title="Remove reserved handle"
        description={`Anyone will be able to claim @${removing ?? ''}.`}
        confirmLabel="Remove"
        danger
        pending={remove.isPending}
        error={getErrorMessage(remove.error)}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) remove.mutate(removing);
        }}
      />
    </section>
  );
}
