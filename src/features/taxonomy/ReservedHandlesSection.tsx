import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { TableToolbar } from '@/components/layout/TableToolbar';
import { Alert } from '@/components/ui/Alert';
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import { ReservedHandleForm } from '@/features/taxonomy/ReservedHandleForm';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

export function ReservedHandlesSection({ canWrite }: { canWrite: boolean }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [dense, setDense] = useState(false);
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

  const filtered = useMemo(() => {
    const items = handles.data ?? [];
    const needle = search.trim().toLowerCase();
    if (!needle) return items;
    return items.filter(
      (row) =>
        row.handle.toLowerCase().includes(needle) ||
        (row.reason ?? '').toLowerCase().includes(needle),
    );
  }, [handles.data, search]);

  const error = getErrorMessage(handles.error);

  return (
    <section className="space-y-4">
      {error ? <Alert variant="error">{error}</Alert> : null}
      {canWrite ? <ReservedHandleForm /> : null}

      <TableToolbar dense={dense} onToggleDense={() => setDense((prev) => !prev)}>
        <div className="min-w-[220px] max-w-sm flex-1">
          <label htmlFor="reserved-handle-search" className="sr-only">
            Search handles
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            />
            <input
              id="reserved-handle-search"
              type="search"
              placeholder="Search handles"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-fg placeholder:text-fg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>
      </TableToolbar>

      {handles.isPending ? <p className="text-sm text-fg-muted">Loading handles...</p> : null}

      {handles.data ? (
        <Table dense={dense}>
          <TableHeader>
            <TableRow>
              <TableHead>Handle</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead className="w-16 text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableEmpty
                colSpan={3}
                title="No reserved handles"
                description="Handles added above are blocked from creator or user registration."
              />
            ) : null}
            {filtered.map((row) => (
              <TableRow key={row.handle}>
                <TableCell className="font-mono text-xs font-medium text-fg">
                  @{row.handle}
                </TableCell>
                <TableCell className="text-fg-muted">{row.reason || '—'}</TableCell>
                <TableCell className="text-right">
                  {canWrite ? (
                    <button
                      type="button"
                      aria-label={`Remove ${row.handle}`}
                      onClick={() => {
                        remove.reset();
                        setRemoving(row.handle);
                      }}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-fg-muted transition hover:bg-surface-2 hover:text-danger-600"
                    >
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                    </button>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : null}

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
