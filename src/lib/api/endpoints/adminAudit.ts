import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { buildQuery, type Schemas } from '@/lib/api/adminQuery';
import { apiRequest } from '@/lib/api/client';
import type { operations } from '@/lib/api/types';

export type AuditLogRow = Schemas['AuditLogRow'];
export type AuditLogPage = Schemas['Page_AuditLogRow_'];
export type AuditFilters = NonNullable<
  operations['list_audit_logs_api_v1_admin_audit_logs_get']['parameters']['query']
>;

export const adminAuditApi = {
  list: (filters: AuditFilters, signal?: AbortSignal) =>
    apiRequest<AuditLogPage>(`/admin/audit-logs${buildQuery(filters)}`, { signal }),
};

export function useAuditLogs(filters: AuditFilters) {
  return useQuery({
    queryKey: ['admin', 'audit-logs', filters] as const,
    queryFn: ({ signal }) => adminAuditApi.list(filters, signal),
    placeholderData: keepPreviousData,
  });
}
