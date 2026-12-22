import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { buildQuery, jsonBody, type Schemas } from '@/lib/api/adminQuery';
import { apiRequest } from '@/lib/api/client';
import type { operations } from '@/lib/api/types';

export type CaseRow = Schemas['CaseRow'];
export type CasePage = Schemas['Page_CaseRow_'];
export type CaseAction = Schemas['CaseActionRequest']['action'];
export type CaseActionRequest = Schemas['CaseActionRequest'];
export type CaseActionOut = Schemas['CaseActionOut'];
export type CaseFilters = NonNullable<
  operations['list_cases_api_v1_admin_moderation_cases_get']['parameters']['query']
>;
export type CaseDetail = Schemas['CaseDetailOut'];
export type CaseReport = Schemas['CaseReportOut'];
export type CaseActionHistory = Schemas['CaseActionHistoryOut'];
export type TargetPreview = Schemas['TargetPreviewOut'];
export type AdminVideoRow = Schemas['AdminVideoRow'];
export type AdminVideoPage = Schemas['Page_AdminVideoRow_'];
export type VideoModerateRequest = Schemas['VideoModerateRequest'];
export type VideoFilters = NonNullable<
  operations['list_videos_api_v1_admin_videos_get']['parameters']['query']
>;

export const adminModerationApi = {
  cases: (filters: CaseFilters, signal?: AbortSignal) =>
    apiRequest<CasePage>(`/admin/moderation/cases${buildQuery(filters)}`, { signal }),
  caseDetail: (id: string, signal?: AbortSignal) =>
    apiRequest<CaseDetail>(`/admin/moderation/cases/${id}`, { signal }),
  claim: (id: string) =>
    apiRequest<CaseRow>(`/admin/moderation/cases/${id}/claim`, { method: 'POST' }),
  act: (id: string, body: CaseActionRequest) =>
    apiRequest<CaseActionOut>(`/admin/moderation/cases/${id}/actions`, {
      method: 'POST',
      body: jsonBody(body),
    }),
  videos: (filters: VideoFilters, signal?: AbortSignal) =>
    apiRequest<AdminVideoPage>(`/admin/videos${buildQuery(filters)}`, { signal }),
  moderateVideo: (id: string, body: VideoModerateRequest) =>
    apiRequest<Schemas['ModerationActionOut']>(`/admin/videos/${id}/moderate`, {
      method: 'POST',
      body: jsonBody(body),
    }),
};

export const moderationKeys = {
  all: ['admin', 'moderation'] as const,
  cases: (filters: CaseFilters) => ['admin', 'moderation', 'cases', filters] as const,
  videos: (filters: VideoFilters) => ['admin', 'moderation', 'videos', filters] as const,
  detail: (id: string) => ['admin', 'moderation', 'case-detail', id] as const,
};

export function useModerationCases(filters: CaseFilters) {
  return useQuery({
    queryKey: moderationKeys.cases(filters),
    queryFn: ({ signal }) => adminModerationApi.cases(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useCaseDetail(id: string | null) {
  return useQuery({
    queryKey: moderationKeys.detail(id ?? ''),
    queryFn: ({ signal }) => adminModerationApi.caseDetail(id as string, signal),
    enabled: Boolean(id),
  });
}

export function useClaimCase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminModerationApi.claim(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: moderationKeys.all }),
  });
}

export function useCaseAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CaseActionRequest }) =>
      adminModerationApi.act(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: moderationKeys.all }),
  });
}

export function useAdminVideos(filters: VideoFilters) {
  return useQuery({
    queryKey: moderationKeys.videos(filters),
    queryFn: ({ signal }) => adminModerationApi.videos(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useModerateVideo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: VideoModerateRequest }) =>
      adminModerationApi.moderateVideo(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: moderationKeys.all }),
  });
}
