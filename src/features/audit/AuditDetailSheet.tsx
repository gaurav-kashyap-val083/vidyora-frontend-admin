import { AuditDiff } from '@/components/data/AuditDiff';
import { KeyValueList } from '@/components/data/KeyValueList';
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/Sheet';
import { formatDateTime } from '@/lib/admin/format';
import type { AuditLogRow } from '@/lib/api/endpoints/adminAudit';

export function AuditDetailSheet({
  row,
  onClose,
}: {
  row: AuditLogRow | null;
  onClose: () => void;
}) {
  return (
    <Sheet open={row !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
      <SheetContent size="lg">
        {row ? (
          <>
            <SheetHeader>
              <SheetTitle className="font-mono text-base">{row.action}</SheetTitle>
              <SheetDescription>{formatDateTime(row.occurred_at)}</SheetDescription>
            </SheetHeader>
            <SheetBody className="space-y-6">
              <KeyValueList
                columns={2}
                items={[
                  { label: 'Actor', value: row.actor_display_name ?? 'System' },
                  { label: 'Actor id', value: row.actor_id ?? '—', mono: true },
                  {
                    label: 'Target',
                    value: `${row.target_type}${row.target_id ? `: ${row.target_id}` : ''}`,
                    mono: true,
                  },
                  { label: 'IP address', value: row.actor_ip ?? '—', mono: true },
                  { label: 'Request id', value: row.request_id ?? '—', mono: true },
                  { label: 'Entry', value: `#${row.id}`, mono: true },
                ]}
              />
              <section aria-labelledby="audit-changes">
                <h3 id="audit-changes" className="mb-2 text-sm font-semibold text-fg">
                  What changed
                </h3>
                <AuditDiff before={row.before} after={row.after} />
              </section>
            </SheetBody>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
