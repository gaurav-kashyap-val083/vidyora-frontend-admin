import { useMutation, useQuery } from '@tanstack/react-query';

import { ApiClientError, apiRequest, type ApiErrorBody } from '@/lib/api/client';
import type { components } from '@/lib/api/types';

import { buildQuery } from './financeQuery';

export type ReportKey =
  'revenue' | 'mrr' | 'churn' | 'plan-distribution' | 'top-creators' | 'payouts';

export type ReportOut = components['schemas']['app__modules__billing__admin_schemas__ReportOut'];

export interface ReportRange {
  /** Inclusive ISO date (yyyy-MM-dd). */
  from: string;
  to: string;
}

const TOP_CREATORS_LIMIT = 20;

function reportQuery(report: ReportKey, range: ReportRange) {
  return buildQuery({
    from: range.from,
    to: range.to,
    limit: report === 'top-creators' ? TOP_CREATORS_LIMIT : undefined,
  });
}

async function rejectWithApiError(response: Response): Promise<never> {
  let payload: Partial<ApiErrorBody> | undefined;
  try {
    payload = (await response.json()) as Partial<ApiErrorBody>;
  } catch {
    payload = undefined;
  }
  throw new ApiClientError(response.status, {
    error: {
      code: payload?.error?.code ?? 'INTERNAL_ERROR',
      message: payload?.error?.message ?? 'Could not export this report. Try again.',
      details: payload?.error?.details ?? [],
    },
    request_id: payload?.request_id ?? response.headers.get('X-Request-ID') ?? 'unknown',
  });
}

export const reportsApi = {
  get: (report: ReportKey, range: ReportRange, signal?: AbortSignal) =>
    apiRequest<ReportOut>(`/admin/reports/${report}${reportQuery(report, range)}`, { signal }),

  /** The export endpoint answers with text/csv, which `apiRequest` does not return. */
  exportCsv: async (report: ReportKey, range: ReportRange) => {
    const response = await fetch(
      `/api/v1/admin/reports/${report}/export${reportQuery(report, range)}`,
      {
        credentials: 'include',
        signal: AbortSignal.timeout(60_000),
      },
    );
    if (!response.ok) return rejectWithApiError(response);
    const disposition = response.headers.get('content-disposition') ?? '';
    const match = /filename="?([^";]+)"?/i.exec(disposition);
    return {
      blob: await response.blob(),
      filename: match?.[1] ?? `${report}-${range.from}-${range.to}.csv`,
    };
  },
};

export function useAdminReport(report: ReportKey, range: ReportRange) {
  return useQuery({
    queryKey: ['admin', 'reports', report, range] as const,
    queryFn: ({ signal }) => reportsApi.get(report, range, signal),
    staleTime: 60_000,
  });
}

export function useExportReport(report: ReportKey) {
  return useMutation({
    mutationFn: (range: ReportRange) => reportsApi.exportCsv(report, range),
  });
}
