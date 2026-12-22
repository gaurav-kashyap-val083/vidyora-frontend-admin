import type { Schemas } from '@/lib/api/adminQuery';

export type Segment = Schemas['Audience']['segment'];

export const SEGMENT_OPTIONS: { value: Segment; label: string }[] = [
  { value: 'all_users', label: 'All users' },
  { value: 'all_creators', label: 'All creators' },
  { value: 'plan_subscribers', label: 'Subscribers of a plan' },
  { value: 'past_due_owners', label: 'Owners with a past-due plan' },
  { value: 'country', label: 'Users in a country' },
];

export function describeAudience(audience: Record<string, string | null>): string {
  const segment = SEGMENT_OPTIONS.find((option) => option.value === audience.segment);
  const label = segment?.label ?? String(audience.segment ?? 'Unknown');
  if (audience.segment === 'plan_subscribers' && audience.plan_key)
    return `${label}: ${audience.plan_key}`;
  if (audience.segment === 'country' && audience.country_code)
    return `${label}: ${audience.country_code}`;
  return label;
}

/** `datetime-local` value (local time) to an ISO string, or null when empty. */
export function localInputToIso(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
