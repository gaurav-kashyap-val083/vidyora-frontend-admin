import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { buildQuery, type Schemas } from '@/lib/api/adminQuery';
import { apiRequest } from '@/lib/api/client';
import type { operations } from '@/lib/api/types';

export type TimeseriesOut = Schemas['TimeseriesOut'];
export type TimeseriesSeries = Schemas['TimeseriesSeries'];
export type TimeseriesParams =
  operations['metrics_timeseries_api_v1_admin_metrics_timeseries_get']['parameters']['query'];
export type TimeseriesMetric = TimeseriesParams['metric'];
export type TimeseriesRange = NonNullable<TimeseriesParams['range']>;
export type TimeseriesInterval = NonNullable<TimeseriesParams['interval']>;

export const adminTimeseriesApi = {
  get: (params: TimeseriesParams, signal?: AbortSignal) =>
    apiRequest<TimeseriesOut>(`/admin/metrics/timeseries${buildQuery(params)}`, { signal }),
};

export const timeseriesKeys = {
  one: (params: TimeseriesParams) => ['admin', 'timeseries', params] as const,
};

/** `enabled: false` keeps finance-only metrics from being requested by lower roles. */
export function useMetricTimeseries(params: TimeseriesParams, enabled = true) {
  return useQuery({
    queryKey: timeseriesKeys.one(params),
    queryFn: ({ signal }) => adminTimeseriesApi.get(params, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}
