import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiRequest } from '@/lib/api/client';
import type { components, operations } from '@/lib/api/types';

import { buildQuery } from './financeQuery';

type Schemas = components['schemas'];

export type Coupon = Schemas['CouponOut'];
export type CouponPage = Schemas['Paged_CouponOut_'];
export type CouponCreateBody = Schemas['CouponCreate'];
export type CouponUpdateBody = Schemas['CouponUpdate'];
export type CouponRedemption = Schemas['RedemptionOut'];
export type CouponRedemptionPage = Schemas['Paged_RedemptionOut_'];

export type CouponFilters = NonNullable<
  operations['list_coupons_api_v1_admin_coupons_get']['parameters']['query']
>;

export const couponKeys = {
  all: ['admin', 'coupons'] as const,
  list: (filters: CouponFilters) => ['admin', 'coupons', 'list', filters] as const,
  redemptions: (couponId: string, page: number) =>
    ['admin', 'coupons', 'redemptions', couponId, page] as const,
};

export const couponsApi = {
  list: (filters: CouponFilters, signal?: AbortSignal) =>
    apiRequest<CouponPage>(`/admin/coupons${buildQuery(filters)}`, { signal }),

  create: (body: CouponCreateBody) =>
    apiRequest<Coupon>('/admin/coupons', { method: 'POST', body: JSON.stringify(body) }),

  update: (couponId: string, body: CouponUpdateBody) =>
    apiRequest<Coupon>(`/admin/coupons/${couponId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  redemptions: (couponId: string, page: number, pageSize: number, signal?: AbortSignal) =>
    apiRequest<CouponRedemptionPage>(
      `/admin/coupons/${couponId}/redemptions${buildQuery({ page, page_size: pageSize })}`,
      { signal },
    ),
};

export function useAdminCoupons(filters: CouponFilters) {
  return useQuery({
    queryKey: couponKeys.list(filters),
    queryFn: ({ signal }) => couponsApi.list(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CouponCreateBody) => couponsApi.create(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: couponKeys.all }),
  });
}

export function useUpdateCoupon(couponId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CouponUpdateBody) => couponsApi.update(couponId, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: couponKeys.all }),
  });
}

export function useCouponRedemptions(couponId: string | null, page: number, pageSize = 20) {
  return useQuery({
    queryKey: couponKeys.redemptions(couponId ?? '', page),
    queryFn: ({ signal }) => couponsApi.redemptions(couponId as string, page, pageSize, signal),
    enabled: Boolean(couponId),
    placeholderData: keepPreviousData,
  });
}
