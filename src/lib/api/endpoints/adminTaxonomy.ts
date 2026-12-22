import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { buildQuery, jsonBody, type Schemas } from '@/lib/api/adminQuery';
import { apiRequest } from '@/lib/api/client';

export type CategoryOut = Schemas['app__modules__admin__taxonomy_schemas__CategoryOut'];
export type CategoryCreate = Schemas['CategoryCreate'];
export type CategoryPatch = Schemas['CategoryPatch'];
export type ReorderItem = Schemas['ReorderItem'];
export type ReservedHandleOut = Schemas['ReservedHandleOut'];
export type ReservedHandleCreate = Schemas['ReservedHandleCreate'];
export type TagMergeOut = Schemas['TagMergeOut'];
export type TagSummary = Schemas['TagOut'];

export const adminTaxonomyApi = {
  categories: (signal?: AbortSignal) => apiRequest<CategoryOut[]>('/admin/categories', { signal }),
  createCategory: (body: CategoryCreate) =>
    apiRequest<CategoryOut>('/admin/categories', { method: 'POST', body: jsonBody(body) }),
  patchCategory: (id: string, body: CategoryPatch) =>
    apiRequest<CategoryOut>(`/admin/categories/${id}`, { method: 'PATCH', body: jsonBody(body) }),
  reorderCategories: (items: ReorderItem[]) =>
    apiRequest<CategoryOut[]>('/admin/categories', {
      method: 'PATCH',
      body: jsonBody({ items }),
    }),
  /** Admin has no tag search; the public tag page resolves a slug to its id. */
  tagBySlug: async (slug: string, signal?: AbortSignal) =>
    (
      await apiRequest<Schemas['TagPageOut']>(`/tags/${encodeURIComponent(slug)}?limit=1`, {
        signal,
      })
    ).tag,
  mergeTag: (sourceId: string, intoTagId: string) =>
    apiRequest<TagMergeOut>(`/admin/tags/${sourceId}/merge`, {
      method: 'POST',
      body: jsonBody({ into_tag_id: intoTagId }),
    }),
  reservedHandles: (
    params: { q?: string; page: number; page_size: number },
    signal?: AbortSignal,
  ) =>
    apiRequest<Schemas['Page_ReservedHandleOut_']>(`/admin/reserved-handles${buildQuery(params)}`, {
      signal,
    }),
  addReservedHandle: (body: ReservedHandleCreate) =>
    apiRequest<ReservedHandleOut>('/admin/reserved-handles', {
      method: 'POST',
      body: jsonBody(body),
    }),
  removeReservedHandle: (handle: string) =>
    apiRequest<void>(`/admin/reserved-handles${buildQuery({ handle })}`, { method: 'DELETE' }),
};

export const taxonomyKeys = {
  categories: ['admin', 'taxonomy', 'categories'] as const,
  handles: (params: object) => ['admin', 'taxonomy', 'handles', params] as const,
  handlesAll: ['admin', 'taxonomy', 'handles'] as const,
};

export function useAdminCategories() {
  return useQuery({
    queryKey: taxonomyKeys.categories,
    queryFn: ({ signal }) => adminTaxonomyApi.categories(signal),
  });
}

function useCategoryMutation<TVars>(run: (vars: TVars) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: taxonomyKeys.categories }),
  });
}

export const useCreateCategory = () => useCategoryMutation(adminTaxonomyApi.createCategory);
export const useReorderCategories = () => useCategoryMutation(adminTaxonomyApi.reorderCategories);
export const usePatchCategory = () =>
  useCategoryMutation(({ id, body }: { id: string; body: CategoryPatch }) =>
    adminTaxonomyApi.patchCategory(id, body),
  );

export function useMergeTag() {
  return useMutation({
    mutationFn: ({ sourceId, intoTagId }: { sourceId: string; intoTagId: string }) =>
      adminTaxonomyApi.mergeTag(sourceId, intoTagId),
  });
}

export function useReservedHandles(params: { q?: string; page: number; page_size: number }) {
  return useQuery({
    queryKey: taxonomyKeys.handles(params),
    queryFn: ({ signal }) => adminTaxonomyApi.reservedHandles(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useAddReservedHandle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminTaxonomyApi.addReservedHandle,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: taxonomyKeys.handlesAll }),
  });
}

export function useRemoveReservedHandle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminTaxonomyApi.removeReservedHandle,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: taxonomyKeys.handlesAll }),
  });
}
