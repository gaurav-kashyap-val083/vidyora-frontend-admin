import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { isAdminAuthError } from '@/lib/api/client';
import {
  adminAuthApi,
  type AdminLoginPayload,
  type AdminMe,
  type AdminVerifyPayload,
} from '@/lib/api/endpoints/adminAuth';

export const ADMIN_ME_QUERY_KEY = ['admin-me'] as const;

export function useAdminMe() {
  return useQuery<AdminMe | null>({
    queryKey: ADMIN_ME_QUERY_KEY,
    queryFn: async ({ signal }) => {
      try {
        return await adminAuthApi.me(signal);
      } catch (error) {
        if (isAdminAuthError(error)) {
          return null;
        }
        throw error;
      }
    },
    staleTime: 60_000,
    retry: false,
    networkMode: 'always',
  });
}

export function useAdminLogin() {
  return useMutation({
    mutationFn: (payload: AdminLoginPayload) => adminAuthApi.login(payload),
    networkMode: 'always',
  });
}

export function useAdminVerifyTwoFactor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: AdminVerifyPayload) => {
      const result = await adminAuthApi.verifyTwoFactor(payload);
      const me = await adminAuthApi.me();
      return { result, me };
    },
    networkMode: 'always',
    onSuccess: ({ me }) => {
      queryClient.setQueryData(ADMIN_ME_QUERY_KEY, me);
    },
  });
}

export function useAdminLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => adminAuthApi.logout(),
    networkMode: 'always',
    onSettled: () => {
      queryClient.clear();
      queryClient.setQueryData(ADMIN_ME_QUERY_KEY, null);
    },
  });
}
