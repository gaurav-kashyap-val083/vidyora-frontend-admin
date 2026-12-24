import { format } from 'date-fns';

import { ApiClientError } from '@/lib/api/client';

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  return format(new Date(value), 'd MMM yyyy, HH:mm');
}

export function getErrorMessage(error: unknown): string | null {
  if (!error) return null;
  if (error instanceof ApiClientError || error instanceof Error) return error.message;
  return 'Something went wrong.';
}
