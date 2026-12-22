import { format, parseISO } from 'date-fns';

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB', 'PB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value >= 100 ? value.toFixed(0) : value.toFixed(1)} ${units[unit]}`;
}

export function formatNumber(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : new Intl.NumberFormat('en-IN').format(value);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  return format(parseISO(iso), 'd MMM yyyy, HH:mm');
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return format(parseISO(iso), 'd MMM yyyy');
}

/** Amounts arrive in minor units keyed by ISO currency code. */
export function formatMinor(minor: number, currency: string): string {
  try {
    const formatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency });
    const digits = formatter.resolvedOptions().maximumFractionDigits ?? 2;
    return formatter.format(minor / 10 ** digits);
  } catch {
    return `${minor} ${currency}`;
  }
}

export function formatMoneyMap(values: Record<string, number> | null | undefined): string {
  if (!values) return '—';
  const entries = Object.entries(values);
  if (entries.length === 0) return '—';
  return entries.map(([currency, minor]) => formatMinor(minor, currency)).join(' · ');
}

export function titleCase(value: string): string {
  const text = value.replace(/_/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
