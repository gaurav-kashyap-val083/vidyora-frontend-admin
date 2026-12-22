import { useMemo, useState } from 'react';

import { Switch } from '@/components/ui/Switch';
import { cn } from '@/lib/utils/cn';
import { diffJson, formatDiffValue, type DiffKind } from '@/lib/utils/jsonDiff';

export interface AuditDiffProps {
  before: unknown;
  after: unknown;
  /** Keys matching this pattern are masked; pass null only for non-sensitive payloads. */
  redact?: RegExp | null;
  className?: string;
}

const rowClass: Record<DiffKind, string> = {
  added: 'bg-success-50 dark:bg-success-700/20',
  removed: 'bg-danger-50 dark:bg-danger-700/20',
  changed: 'bg-warning-50 dark:bg-warning-700/20',
  unchanged: '',
};

// Marker text keeps the diff readable without colour.
const marker: Record<DiffKind, { symbol: string; label: string }> = {
  added: { symbol: '+', label: 'Added' },
  removed: { symbol: '−', label: 'Removed' },
  changed: { symbol: '~', label: 'Changed' },
  unchanged: { symbol: '', label: 'Unchanged' },
};

export function AuditDiff({ before, after, redact, className }: AuditDiffProps) {
  const [showUnchanged, setShowUnchanged] = useState(false);
  const rows = useMemo(
    () => (redact === undefined ? diffJson(before, after) : diffJson(before, after, redact)),
    [before, after, redact],
  );
  const visible = showUnchanged ? rows : rows.filter((row) => row.kind !== 'unchanged');
  const changedCount = rows.filter((row) => row.kind !== 'unchanged').length;

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-fg-muted" aria-live="polite">
          {changedCount === 0
            ? 'No changes recorded.'
            : `${changedCount} field${changedCount === 1 ? '' : 's'} changed`}
        </p>
        <Switch label="Show unchanged" checked={showUnchanged} onCheckedChange={setShowUnchanged} />
      </div>
      {visible.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full border-collapse text-left font-mono text-[13px]">
            <caption className="sr-only">Before and after values</caption>
            <thead className="border-b border-line bg-surface-2">
              <tr>
                <th scope="col" className="w-8 px-2 py-2" aria-label="Change type" />
                <th
                  scope="col"
                  className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-fg-muted"
                >
                  Field
                </th>
                <th
                  scope="col"
                  className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-fg-muted"
                >
                  Before
                </th>
                <th
                  scope="col"
                  className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-fg-muted"
                >
                  After
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr
                  key={row.path}
                  data-kind={row.kind}
                  className={cn('border-b border-line last:border-0', rowClass[row.kind])}
                >
                  <td className="px-2 py-1.5 text-center font-semibold text-fg">
                    <span aria-hidden="true">{marker[row.kind].symbol}</span>
                    <span className="sr-only">{marker[row.kind].label}</span>
                  </td>
                  <td className="break-all px-3 py-1.5 text-fg">{row.path}</td>
                  <td className="break-all px-3 py-1.5 text-fg-muted">
                    {formatDiffValue(row.before)}
                  </td>
                  <td className="break-all px-3 py-1.5 text-fg">{formatDiffValue(row.after)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
