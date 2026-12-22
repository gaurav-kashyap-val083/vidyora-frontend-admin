import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiRequest } from '@/lib/api/client';
import type { components } from '@/lib/api/types';

import { buildQuery } from './financeQuery';

type Schemas = components['schemas'];

export type AdminPlan = Schemas['AdminPlanOut'];
export type AdminPlanPrice = Schemas['AdminPlanPriceOut'];
export type AdminFeature = Schemas['FeatureOut'];
export type PlanCreateBody = Schemas['PlanCreate'];
export type PlanUpdateBody = Schemas['PlanUpdate'];
export type PriceCreateBody = Schemas['PriceCreate'];
export type PlanOverrideBody = Schemas['PlanOverrideRequest'];
export type PlanOverrideResult = Schemas['PlanOverrideOut'];
export type AdminSubscriptionPage = Schemas['Paged_AdminSubscriptionOut_'];

export const planKeys = {
  all: ['admin', 'plans'] as const,
  subscribers: (planId: string) => ['admin', 'plans', 'subscribers', planId] as const,
  features: ['admin', 'features'] as const,
};

export const plansApi = {
  list: (signal?: AbortSignal) =>
    apiRequest<Schemas['AdminPlansOut']>('/admin/plans', { signal }).then((out) => out.plans),

  features: (signal?: AbortSignal) => apiRequest<AdminFeature[]>('/admin/features', { signal }),

  create: (body: PlanCreateBody) =>
    apiRequest<AdminPlan>('/admin/plans', { method: 'POST', body: JSON.stringify(body) }),

  update: (planId: string, body: PlanUpdateBody) =>
    apiRequest<AdminPlan>(`/admin/plans/${planId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  putFeatures: (planId: string, features: Record<string, unknown>) =>
    apiRequest<AdminPlan>(`/admin/plans/${planId}/features`, {
      method: 'PUT',
      body: JSON.stringify({ features }),
    }),

  addPrice: (planId: string, body: PriceCreateBody) =>
    apiRequest<AdminPlanPrice>(`/admin/plans/${planId}/prices`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  /** Live subscriber count: `total` of the active subscriptions for one plan (page_size 1). */
  activeSubscriberCount: (planId: string, signal?: AbortSignal) =>
    apiRequest<AdminSubscriptionPage>(
      `/admin/subscriptions${buildQuery({ plan_id: planId, status: 'active', page: 1, page_size: 1 })}`,
      { signal },
    ).then((page) => page.total),

  override: (channelId: string, body: PlanOverrideBody) =>
    apiRequest<PlanOverrideResult>(`/admin/channels/${channelId}/plan-override`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
};

export function useAdminPlans() {
  return useQuery({
    queryKey: planKeys.all,
    queryFn: ({ signal }) => plansApi.list(signal),
    staleTime: 30_000,
  });
}

export function useAdminFeatures() {
  return useQuery({
    queryKey: planKeys.features,
    queryFn: ({ signal }) => plansApi.features(signal),
    staleTime: 5 * 60_000,
  });
}

export function useActiveSubscriberCount(planId: string) {
  return useQuery({
    queryKey: planKeys.subscribers(planId),
    queryFn: ({ signal }) => plansApi.activeSubscriberCount(planId, signal),
    staleTime: 30_000,
  });
}

function useInvalidatePlans() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: planKeys.all });
}

export function useCreatePlan() {
  const invalidate = useInvalidatePlans();
  return useMutation({
    mutationFn: (body: PlanCreateBody) => plansApi.create(body),
    onSuccess: invalidate,
  });
}

export function useUpdatePlan(planId: string) {
  const invalidate = useInvalidatePlans();
  return useMutation({
    mutationFn: (body: PlanUpdateBody) => plansApi.update(planId, body),
    onSuccess: invalidate,
  });
}

export function usePutPlanFeatures() {
  const invalidate = useInvalidatePlans();
  return useMutation({
    mutationFn: ({ planId, features }: { planId: string; features: Record<string, unknown> }) =>
      plansApi.putFeatures(planId, features),
    onSuccess: invalidate,
  });
}

export function useAddPlanPrice(planId: string) {
  const invalidate = useInvalidatePlans();
  return useMutation({
    mutationFn: (body: PriceCreateBody) => plansApi.addPrice(planId, body),
    onSuccess: invalidate,
  });
}

export function usePlanOverride(channelId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PlanOverrideBody) => plansApi.override(channelId, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'subscriptions'] }),
  });
}
