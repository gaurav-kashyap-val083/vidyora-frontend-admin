import { format } from 'date-fns';

export function formatDateTime(iso: string | null | undefined): string {
  return iso ? format(new Date(iso), 'd MMM yyyy, HH:mm') : '—';
}

export function formatDate(iso: string | null | undefined): string {
  return iso ? format(new Date(iso), 'd MMM yyyy') : '—';
}
