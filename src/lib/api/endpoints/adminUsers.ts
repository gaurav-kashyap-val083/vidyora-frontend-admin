import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { buildQuery, jsonBody, type Schemas } from '@/lib/api/adminQuery';
import { ApiClientError, apiRequest, type ApiErrorBody } from '@/lib/api/client';
import type { operations } from '@/lib/api/types';

export type AdminUserRow = Schemas['AdminUserRow'];
export type AdminUserDetail = Schemas['AdminUserDetail'];
export type AdminUserPage = Schemas['Page_AdminUserRow_'];
export type ActivityEvent = Schemas['ActivityEvent'];
export type ModerationActionOut = Schemas['ModerationActionOut'];
export type UserPatch = Schemas['UserPatch'];
export type SanctionRequest = Schemas['SanctionRequest'];
export type SuspendUserRequest = Schemas['SuspendUserRequest'];
export type ImpersonationOut = Schemas['ImpersonationOut'];

export type UserPurchase = Schemas['UserPurchaseOut'];
export type UserPurchasePage = Schemas['Page_UserPurchaseOut_'];
export type UserEnrollment = Schemas['UserEnrollmentOut'];
export type UserEnrollmentPage = Schemas['Page_UserEnrollmentOut_'];
export type UserReport = Schemas['UserReportOut'];
export type UserReportPage = Schemas['Page_UserReportOut_'];
export type UserFilters = NonNullable<
  operations['list_users_api_v1_admin_users_get']['parameters']['query']
>;
export type UserStatus = AdminUserRow['status'];

export const adminUsersApi = {
  list: (filters: UserFilters, signal?: AbortSignal) =>
    apiRequest<AdminUserPage>(`/admin/users${buildQuery(filters)}`, { signal }),
  get: (id: string, signal?: AbortSignal) =>
    apiRequest<AdminUserDetail>(`/admin/users/${id}`, { signal }),
  activity: (id: string, limit: number, signal?: AbortSignal) =>
    apiRequest<Schemas['ActivityOut']>(`/admin/users/${id}/activity${buildQuery({ limit })}`, {
      signal,
    }),
  purchases: (id: string, page: number, pageSize: number, signal?: AbortSignal) =>
    apiRequest<UserPurchasePage>(
      `/admin/users/${id}/purchases${buildQuery({ page, page_size: pageSize })}`,
      { signal },
    ),
  enrollments: (id: string, page: number, pageSize: number, signal?: AbortSignal) =>
    apiRequest<UserEnrollmentPage>(
      `/admin/users/${id}/enrollments${buildQuery({ page, page_size: pageSize })}`,
      { signal },
    ),
  reports: (id: string, page: number, pageSize: number, signal?: AbortSignal) =>
    apiRequest<UserReportPage>(
      `/admin/users/${id}/reports${buildQuery({ page, page_size: pageSize })}`,
      { signal },
    ),
  patch: (id: string, body: UserPatch) =>
    apiRequest<AdminUserDetail>(`/admin/users/${id}`, { method: 'PATCH', body: jsonBody(body) }),
  suspend: (id: string, body: SuspendUserRequest) =>
    apiRequest<ModerationActionOut>(`/admin/users/${id}/suspend`, {
      method: 'POST',
      body: jsonBody(body),
    }),
  unsuspend: (id: string, body: SanctionRequest) =>
    apiRequest<ModerationActionOut>(`/admin/users/${id}/unsuspend`, {
      method: 'POST',
      body: jsonBody(body),
    }),
  ban: (id: string, body: SanctionRequest) =>
    apiRequest<ModerationActionOut>(`/admin/users/${id}/ban`, {
      method: 'POST',
      body: jsonBody(body),
    }),
  passwordReset: (id: string) =>
    apiRequest<Schemas['StatusOut']>(`/admin/users/${id}/password-reset`, { method: 'POST' }),
  impersonate: (id: string) =>
    apiRequest<ImpersonationOut>(`/admin/users/${id}/impersonate`, { method: 'POST' }),
};

/** CSV export (super admin). Returns the file as a Blob; the caller triggers the download. */
export async function exportUsersCsv(
  filters: Omit<UserFilters, 'page' | 'page_size'>,
  reason: string,
): Promise<Blob> {
  const query = buildQuery({ ...filters, reason: reason.slice(0, 200) });
  const response = await fetch(`/api/v1/admin/users/export${query}`, {
    credentials: 'include',
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) {
    let body: ApiErrorBody;
    try {
      body = (await response.json()) as ApiErrorBody;
    } catch {
      body = {
        error: { code: 'EXPORT_FAILED', message: 'The export failed.', details: [] },
        request_id: 'unknown',
      };
    }
    throw new ApiClientError(response.status, body);
  }
  return response.blob();
}

export const userKeys = {
  all: ['admin', 'users'] as const,
  list: (filters: UserFilters) => ['admin', 'users', 'list', filters] as const,
  detail: (id: string) => ['admin', 'users', 'detail', id] as const,
  activity: (id: string) => ['admin', 'users', 'activity', id] as const,
  tab: (id: string, tab: 'purchases' | 'enrollments' | 'reports', page: number) =>
    ['admin', 'users', tab, id, page] as const,
};

export function useAdminUsers(filters: UserFilters) {
  return useQuery({
    queryKey: userKeys.list(filters),
    queryFn: ({ signal }) => adminUsersApi.list(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useAdminUser(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: ({ signal }) => adminUsersApi.get(id, signal),
    enabled: Boolean(id),
  });
}

export function useUserActivity(id: string, limit = 50) {
  return useQuery({
    queryKey: [...userKeys.activity(id), limit],
    queryFn: ({ signal }) => adminUsersApi.activity(id, limit, signal),
    enabled: Boolean(id),
  });
}

export function useUserPurchases(id: string, page: number, pageSize = 20) {
  return useQuery({
    queryKey: userKeys.tab(id, 'purchases', page),
    queryFn: ({ signal }) => adminUsersApi.purchases(id, page, pageSize, signal),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });
}

export function useUserEnrollments(id: string, page: number, pageSize = 20) {
  return useQuery({
    queryKey: userKeys.tab(id, 'enrollments', page),
    queryFn: ({ signal }) => adminUsersApi.enrollments(id, page, pageSize, signal),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });
}

export function useUserReports(id: string, page: number, pageSize = 20) {
  return useQuery({
    queryKey: userKeys.tab(id, 'reports', page),
    queryFn: ({ signal }) => adminUsersApi.reports(id, page, pageSize, signal),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });
}

/** One mutation per action keeps loading and error state local to each dialog. */
export function useUserMutation<TVars, TResult>(
  run: (id: string, vars: TVars) => Promise<TResult>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, vars }: { id: string; vars: TVars }) => run(id, vars),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.all }),
  });
}

export const useSuspendUser = () => useUserMutation(adminUsersApi.suspend);
export const useUnsuspendUser = () => useUserMutation(adminUsersApi.unsuspend);
export const useBanUser = () => useUserMutation(adminUsersApi.ban);
export const usePatchUser = () => useUserMutation(adminUsersApi.patch);

export function usePasswordReset() {
  return useMutation({ mutationFn: (id: string) => adminUsersApi.passwordReset(id) });
}

export function useImpersonateUser() {
  return useMutation({ mutationFn: (id: string) => adminUsersApi.impersonate(id) });
}
