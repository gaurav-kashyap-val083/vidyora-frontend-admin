import type { components } from '@/lib/api/types';

export type Schemas = components['schemas'];

type QueryValue = string | number | boolean | null | undefined;

/** Builds `?a=1&b=2`, skipping empty values. Returns '' when nothing is set. */
export function buildQuery(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

export function jsonBody(payload: unknown): string {
  return JSON.stringify(payload);
}
