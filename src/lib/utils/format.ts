import { format } from 'date-fns';

import { ApiClientError } from '@/lib/api/client';

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  return format(new Date(value), 'd MMM yyyy');
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  return format(new Date(value), 'd MMM yyyy, HH:mm');
}

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes == null || !Number.isFinite(bytes)) return '—';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let idx = 0;
  let value = bytes;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  const formatted = idx === 0 ? String(value) : value >= 100 ? value.toFixed(0) : value.toFixed(1);
  return `${formatted.replace(/\.0$/, '')} ${units[idx]}`;
}

export function formatCurrencyMinor(amountMinor: number, currency: string): string {
  if (amountMinor === 0) {
    return `Free (${currency.toUpperCase()})`;
  }
  const major = amountMinor / 100;
  const code = currency.toUpperCase();
  if (code === 'INR') {
    return `₹${major.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  if (code === 'USD') {
    return `$${major.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `${code} ${major.toFixed(2)}`;
}

export function getInitials(name: string | null | undefined, fallback = 'SA'): string {
  if (!name) return fallback;
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function getErrorMessage(error: unknown): string | null {
  if (!error) return null;
  if (error instanceof ApiClientError || error instanceof Error) return error.message;
  return 'Something went wrong.';
}
