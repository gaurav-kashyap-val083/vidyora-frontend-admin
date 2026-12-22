import type { CaseAction, CaseRow } from '@/lib/api/endpoints/adminModeration';

export const CASE_ACTION_LABEL: Record<CaseAction, string> = {
  dismiss: 'Dismiss',
  hide: 'Hide (temporary)',
  remove: 'Remove',
  restore: 'Restore',
  age_restrict: 'Age-restrict',
  strike: 'Issue strike',
  suspend_channel: 'Suspend channel',
  suspend_user: 'Suspend user',
  ban_user: 'Ban user',
};

/** Actions that make sense per target type; the API stays the authority on what it accepts. */
export const ACTIONS_BY_TARGET: Record<CaseRow['target_type'], CaseAction[]> = {
  video: ['dismiss', 'hide', 'remove', 'age_restrict', 'strike', 'restore'],
  comment: ['dismiss', 'hide', 'remove', 'restore'],
  channel: ['dismiss', 'strike', 'suspend_channel'],
  user: ['dismiss', 'suspend_user', 'ban_user'],
  course: ['dismiss', 'hide', 'remove', 'strike', 'restore'],
  review: ['dismiss', 'hide', 'remove', 'restore'],
};

export const DESTRUCTIVE_ACTIONS: ReadonlySet<CaseAction> = new Set([
  'remove',
  'strike',
  'suspend_channel',
  'suspend_user',
  'ban_user',
]);

export function formatReasons(reasons: Record<string, number>): string {
  const entries = Object.entries(reasons).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return '—';
  return entries
    .map(([code, count]) => {
      const text = code.replace(/_/g, ' ');
      return `${text.charAt(0).toUpperCase()}${text.slice(1)} (${count})`;
    })
    .join(', ');
}

/** Whether the keyboard shortcut or button may run `action` on this case right now. */
export function canActOn(row: CaseRow, action: CaseAction): boolean {
  return row.status !== 'resolved' && ACTIONS_BY_TARGET[row.target_type].includes(action);
}
