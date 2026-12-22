import type { SelectOption } from '@/components/ui/Select';

/** Reason codes the report flow already uses; the API accepts any `^[a-z][a-z0-9_]{1,39}$`. */
export const SANCTION_REASON_OPTIONS: SelectOption[] = [
  { value: 'spam', label: 'Spam' },
  { value: 'harassment', label: 'Harassment' },
  { value: 'hate', label: 'Hate' },
  { value: 'sexual', label: 'Sexual content' },
  { value: 'violence', label: 'Violence' },
  { value: 'misleading', label: 'Misleading' },
  { value: 'copyright', label: 'Copyright' },
  { value: 'child_safety', label: 'Child safety' },
  { value: 'other', label: 'Other' },
];

export const RESTORE_REASON_OPTIONS: SelectOption[] = [
  { value: 'appeal_accepted', label: 'Appeal accepted' },
  { value: 'issue_resolved', label: 'Issue resolved' },
  { value: 'mistake', label: 'Action was a mistake' },
  { value: 'other', label: 'Other' },
];

export const SUSPEND_DURATION_OPTIONS: SelectOption[] = [
  { value: 'indefinite', label: 'Until restored' },
  { value: '1', label: '1 day' },
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
];

/** ISO timestamp N days from now, or null for "until restored". */
export function suspendUntil(duration: string, now: Date = new Date()): string | null {
  const days = Number(duration);
  if (!Number.isFinite(days) || days <= 0) return null;
  return new Date(now.getTime() + days * 86_400_000).toISOString();
}
