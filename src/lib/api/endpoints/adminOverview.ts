import { useQuery } from '@tanstack/react-query';

import { buildQuery, type Schemas } from '@/lib/api/adminQuery';
import { apiRequest } from '@/lib/api/client';

export type OverviewOut = Schemas['app__modules__admin__management_schemas__OverviewOut'];
export type HealthOut = Schemas['HealthOut'];
export type OverviewRange = OverviewOut['range'];

export const OVERVIEW_RANGES: readonly OverviewRange[] = ['7d', '30d', '90d'];

export const adminOverviewApi = {
  overview: (range: OverviewRange, signal?: AbortSignal) =>
    apiRequest<OverviewOut>(`/admin/metrics/overview${buildQuery({ range })}`, { signal }),
  health: (signal?: AbortSignal) => apiRequest<HealthOut>('/admin/system/health', { signal }),
};

export const overviewKeys = {
  overview: (range: OverviewRange) => ['admin', 'overview', range] as const,
  health: ['admin', 'system-health'] as const,
};

export function useOverviewMetrics(range: OverviewRange) {
  return useQuery({
    queryKey: overviewKeys.overview(range),
    queryFn: ({ signal }) => adminOverviewApi.overview(range, signal),
  });
}

export function useSystemHealth() {
  return useQuery({
    queryKey: overviewKeys.health,
    queryFn: ({ signal }) => adminOverviewApi.health(signal),
    refetchInterval: 30_000,
  });
}
