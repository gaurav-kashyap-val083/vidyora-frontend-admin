import { formatDistanceToNowStrict, parseISO } from 'date-fns';
import { Link } from 'react-router-dom';

import { KeyValueList } from '@/components/data/KeyValueList';
import { Button } from '@/components/ui/Button';
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/Sheet';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatDateTime, titleCase } from '@/lib/admin/format';
import type { CaseAction, CaseRow } from '@/lib/api/endpoints/adminModeration';

import { ACTIONS_BY_TARGET, CASE_ACTION_LABEL, canActOn, DESTRUCTIVE_ACTIONS } from './caseActions';
import { CaseDetailSections } from './CaseDetailSections';

export interface CaseSheetProps {
  row: CaseRow | null;
  onClose: () => void;
  onClaim: (row: CaseRow) => void;
  claiming: boolean;
  onAction: (row: CaseRow, action: CaseAction) => void;
}

function targetLink(row: CaseRow): string | null {
  if (row.target_type === 'user') return `/users/${row.target_id}`;
  if (row.target_type === 'channel') return `/channels/${row.target_id}`;
  return null;
}

export function CaseSheet({ row, onClose, onClaim, claiming, onAction }: CaseSheetProps) {
  const link = row ? targetLink(row) : null;
  const total = row
    ? Math.max(
        1,
        Object.values(row.reasons).reduce((sum, n) => sum + n, 0),
      )
    : 1;

  return (
    <Sheet open={row !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
      <SheetContent size="lg">
        {row ? (
          <>
            <SheetHeader>
              <SheetTitle>
                {row.target_label ?? `${titleCase(row.target_type)} ${row.target_id}`}
              </SheetTitle>
              <SheetDescription>
                {titleCase(row.target_type)} case · {row.report_count} report
                {row.report_count === 1 ? '' : 's'}
              </SheetDescription>
            </SheetHeader>
            <SheetBody className="space-y-6">
              <section aria-labelledby="case-target">
                <h3 id="case-target" className="mb-2 text-sm font-semibold text-fg">
                  Target
                </h3>
                <KeyValueList
                  items={[
                    { label: 'Type', value: titleCase(row.target_type) },
                    { label: 'Name', value: row.target_label ?? 'Not available' },
                    { label: 'Id', value: row.target_id, mono: true },
                    {
                      label: 'Open in admin',
                      value: link ? (
                        <Link to={link} className="text-primary hover:underline">
                          View {row.target_type}
                        </Link>
                      ) : (
                        'No admin page for this type'
                      ),
                    },
                  ]}
                />
              </section>

              <CaseDetailSections caseId={row.id} />

              <section aria-labelledby="case-reasons">
                <h3 id="case-reasons" className="mb-2 text-sm font-semibold text-fg">
                  Reports by reason
                </h3>
                <ul className="space-y-2">
                  {Object.entries(row.reasons)
                    .sort((a, b) => b[1] - a[1])
                    .map(([code, count]) => (
                      <li key={code}>
                        <div className="flex justify-between text-sm">
                          <span className="text-fg">{titleCase(code)}</span>
                          <span className="text-fg-muted">{count}</span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-surface-2" aria-hidden="true">
                          <div
                            className="h-1.5 rounded-full bg-primary"
                            style={{ width: `${Math.round((count / total) * 100)}%` }}
                          />
                        </div>
                      </li>
                    ))}
                </ul>
              </section>

              <section aria-labelledby="case-status">
                <h3 id="case-status" className="mb-2 text-sm font-semibold text-fg">
                  Case
                </h3>
                <KeyValueList
                  items={[
                    { label: 'Status', value: <StatusPill status={row.status} /> },
                    { label: 'Severity', value: `${row.severity} of 4` },
                    {
                      label: 'Opened',
                      value: `${formatDateTime(row.created_at)} (${formatDistanceToNowStrict(parseISO(row.created_at))} ago)`,
                    },
                    {
                      label: 'Claimed by',
                      value: row.assigned_to ?? 'Nobody yet',
                      mono: Boolean(row.assigned_to),
                    },
                    { label: 'Resolved', value: formatDateTime(row.resolved_at) },
                  ]}
                />
              </section>
            </SheetBody>
            <SheetFooter className="flex-wrap sm:justify-start">
              {row.status === 'open' && !row.assigned_to ? (
                <Button onClick={() => onClaim(row)} loading={claiming}>
                  Claim case
                </Button>
              ) : null}
              {ACTIONS_BY_TARGET[row.target_type].map((action) => (
                <Button
                  key={action}
                  size="sm"
                  variant={DESTRUCTIVE_ACTIONS.has(action) ? 'danger' : 'secondary'}
                  disabled={!canActOn(row, action)}
                  onClick={() => onAction(row, action)}
                >
                  {CASE_ACTION_LABEL[action]}
                </Button>
              ))}
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
