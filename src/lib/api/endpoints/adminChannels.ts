import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { buildQuery, jsonBody, type Schemas } from '@/lib/api/adminQuery';
import { apiRequest } from '@/lib/api/client';
import type { operations } from '@/lib/api/types';

export type AdminChannelRow = Schemas['AdminChannelRow'];
export type AdminChannelDetail = Schemas['AdminChannelDetail'];
export type AdminChannelPage = Schemas['Page_AdminChannelRow_'];
export type SuspendChannelRequest = Schemas['SuspendChannelRequest'];
export type ChannelFilters = NonNullable<
  operations['list_channels_api_v1_admin_channels_get']['parameters']['query']
>;

export const adminChannelsApi = {
  list: (filters: ChannelFilters, signal?: AbortSignal) =>
    apiRequest<AdminChannelPage>(`/admin/channels${buildQuery(filters)}`, { signal }),
  get: (id: string, signal?: AbortSignal) =>
    apiRequest<AdminChannelDetail>(`/admin/channels/${id}`, { signal }),
  verify: (id: string, verified: boolean) =>
    apiRequest<AdminChannelDetail>(`/admin/channels/${id}/verify`, {
      method: 'POST',
      body: jsonBody({ verified }),
    }),
  suspend: (id: string, body: SuspendChannelRequest) =>
    apiRequest<Schemas['ModerationActionOut']>(`/admin/channels/${id}/suspend`, {
      method: 'POST',
      body: jsonBody(body),
    }),
};

export const channelKeys = {
  all: ['admin', 'channels'] as const,
  list: (filters: ChannelFilters) => ['admin', 'channels', 'list', filters] as const,
  detail: (id: string) => ['admin', 'channels', 'detail', id] as const,
};

export function useAdminChannels(filters: ChannelFilters) {
  return useQuery({
    queryKey: channelKeys.list(filters),
    queryFn: ({ signal }) => adminChannelsApi.list(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useAdminChannel(id: string) {
  return useQuery({
    queryKey: channelKeys.detail(id),
    queryFn: ({ signal }) => adminChannelsApi.get(id, signal),
    enabled: Boolean(id),
  });
}

export function useVerifyChannel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, verified }: { id: string; verified: boolean }) =>
      adminChannelsApi.verify(id, verified),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: channelKeys.all }),
  });
}

export function useSuspendChannel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: SuspendChannelRequest }) =>
      adminChannelsApi.suspend(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: channelKeys.all }),
  });
}
