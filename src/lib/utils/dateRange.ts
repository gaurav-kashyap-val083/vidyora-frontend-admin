import { endOfMonth, format, startOfMonth, startOfYear, subDays, subMonths } from 'date-fns';

export interface DateRange {
  /** Inclusive ISO date (yyyy-MM-dd). */
  from: string;
  /** Inclusive ISO date (yyyy-MM-dd). */
  to: string;
}

export type DateRangePresetId =
  'last7' | 'last30' | 'last90' | 'thisMonth' | 'lastMonth' | 'yearToDate';

export const DATE_RANGE_PRESETS: { id: DateRangePresetId; label: string }[] = [
  { id: 'last7', label: 'Last 7 days' },
  { id: 'last30', label: 'Last 30 days' },
  { id: 'last90', label: 'Last 90 days' },
  { id: 'thisMonth', label: 'This month' },
  { id: 'lastMonth', label: 'Last month' },
  { id: 'yearToDate', label: 'Year to date' },
];

const ISO = 'yyyy-MM-dd';

export function resolvePreset(id: DateRangePresetId, now: Date = new Date()): DateRange {
  switch (id) {
    case 'last7':
      return { from: format(subDays(now, 6), ISO), to: format(now, ISO) };
    case 'last30':
      return { from: format(subDays(now, 29), ISO), to: format(now, ISO) };
    case 'last90':
      return { from: format(subDays(now, 89), ISO), to: format(now, ISO) };
    case 'thisMonth':
      return { from: format(startOfMonth(now), ISO), to: format(now, ISO) };
    case 'lastMonth': {
      const previous = subMonths(now, 1);
      return { from: format(startOfMonth(previous), ISO), to: format(endOfMonth(previous), ISO) };
    }
    case 'yearToDate':
      return { from: format(startOfYear(now), ISO), to: format(now, ISO) };
  }
}

export function isValidRange(range: DateRange): boolean {
  return Boolean(range.from) && Boolean(range.to) && range.from <= range.to;
}

export function matchPreset(range: DateRange, now: Date = new Date()): DateRangePresetId | null {
  const hit = DATE_RANGE_PRESETS.find((preset) => {
    const candidate = resolvePreset(preset.id, now);
    return candidate.from === range.from && candidate.to === range.to;
  });
  return hit?.id ?? null;
}

export function formatRangeLabel(range: DateRange, now: Date = new Date()): string {
  const preset = matchPreset(range, now);
  if (preset) return DATE_RANGE_PRESETS.find((p) => p.id === preset)?.label ?? '';
  const from = new Date(`${range.from}T00:00:00`);
  const to = new Date(`${range.to}T00:00:00`);
  return `${format(from, 'd MMM yyyy')} – ${format(to, 'd MMM yyyy')}`;
}
