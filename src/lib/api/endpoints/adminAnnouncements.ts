import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { buildQuery, jsonBody, type Schemas } from '@/lib/api/adminQuery';
import { apiRequest } from '@/lib/api/client';
import type { operations } from '@/lib/api/types';

export type AnnouncementOut = Schemas['AnnouncementOut'];
export type AnnouncementCreate = Schemas['AnnouncementCreate'];
export type AnnouncementPage = Schemas['Page_AnnouncementOut_'];
export type AnnouncementFilters = NonNullable<
  operations['list_announcements_api_v1_admin_announcements_get']['parameters']['query']
>;

export const adminAnnouncementsApi = {
  list: (filters: AnnouncementFilters, signal?: AbortSignal) =>
    apiRequest<AnnouncementPage>(`/admin/announcements${buildQuery(filters)}`, { signal }),
  create: (body: AnnouncementCreate) =>
    apiRequest<AnnouncementOut>('/admin/announcements', {
      method: 'POST',
      body: jsonBody(body),
    }),
  send: (id: string, scheduledAt: string | null) =>
    apiRequest<Schemas['AnnouncementSendOut']>(`/admin/announcements/${id}/send`, {
      method: 'POST',
      body: jsonBody({ scheduled_at: scheduledAt }),
    }),
};

export const announcementKeys = {
  all: ['admin', 'announcements'] as const,
  list: (filters: AnnouncementFilters) => ['admin', 'announcements', 'list', filters] as const,
};

export function useAnnouncements(filters: AnnouncementFilters) {
  return useQuery({
    queryKey: announcementKeys.list(filters),
    queryFn: ({ signal }) => adminAnnouncementsApi.list(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useCreateAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminAnnouncementsApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: announcementKeys.all }),
  });
}

export function useSendAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, scheduledAt }: { id: string; scheduledAt: string | null }) =>
      adminAnnouncementsApi.send(id, scheduledAt),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: announcementKeys.all }),
  });
}
