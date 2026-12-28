import { apiRequest } from '@/lib/api/client';

export interface PlanPrice {
  id: string;
  interval: string;
  currency: string;
  amount_minor: number;
  valid_from?: string | null;
  valid_to?: string | null;
}

export interface PlanFeature {
  feature_key: string;
  value: boolean | number | string;
}

export interface AdminPlan {
  id: string;
  key: string;
  name: string;
  description?: string | null;
  position: number;
  is_public: boolean;
  is_active: boolean;
  highlight: boolean;
  prices: PlanPrice[];
  features: PlanFeature[];
  created_at?: string | null;
  updated_at?: string | null;
}

export interface FeatureCatalogItem {
  key: string;
  value_type: string;
  description: string;
}

export interface AdminPlanCreatePayload {
  key: string;
  name: string;
  description?: string | null;
  position: number;
  is_public?: boolean;
  is_active?: boolean;
  highlight?: boolean;
  features?: Record<string, boolean | number>;
}

export interface AdminPlanUpdatePayload {
  name?: string;
  description?: string | null;
  position?: number;
  is_public?: boolean;
  is_active?: boolean;
  highlight?: boolean;
}

export const adminPlansApi = {
  listCatalog: (signal?: AbortSignal) =>
    apiRequest<FeatureCatalogItem[]>('/admin/plans/feature-catalog', { signal }),

  list: (signal?: AbortSignal) => apiRequest<AdminPlan[]>('/admin/plans', { signal }),

  get: (planId: string, signal?: AbortSignal) =>
    apiRequest<AdminPlan>(`/admin/plans/${encodeURIComponent(planId)}`, { signal }),

  create: (payload: AdminPlanCreatePayload) =>
    apiRequest<AdminPlan>('/admin/plans', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (planId: string, payload: AdminPlanUpdatePayload) =>
    apiRequest<AdminPlan>(`/admin/plans/${encodeURIComponent(planId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  updateFeatures: (planId: string, features: Record<string, boolean | number>) =>
    apiRequest<AdminPlan>(`/admin/plans/${encodeURIComponent(planId)}/features`, {
      method: 'PUT',
      body: JSON.stringify({ features }),
    }),

  addPrice: (
    planId: string,
    payload: { interval: 'month' | 'year'; currency: 'INR' | 'USD'; amount_minor: number },
  ) =>
    apiRequest<AdminPlan>(`/admin/plans/${encodeURIComponent(planId)}/prices`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
