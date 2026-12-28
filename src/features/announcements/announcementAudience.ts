import type { AnnouncementAudience, AnnouncementSegment } from '@/lib/api/endpoints/adminPanel';

export const AUDIENCE_OPTIONS: { value: AnnouncementSegment; label: string }[] = [
  { value: 'all_users', label: 'All users' },
  { value: 'all_creators', label: 'All creators' },
  { value: 'plan_subscribers', label: 'Plan subscribers' },
  { value: 'past_due_owners', label: 'Past-due owners' },
  { value: 'country', label: 'Country' },
];

export function audienceLabel(audience: AnnouncementAudience | Record<string, never> | undefined) {
  if (!audience || !('segment' in audience) || !audience.segment) return '—';
  const option = AUDIENCE_OPTIONS.find((item) => item.value === audience.segment);
  if (audience.segment === 'country' && audience.country_code) {
    return `Country ${audience.country_code}`;
  }
  return option?.label ?? audience.segment;
}
