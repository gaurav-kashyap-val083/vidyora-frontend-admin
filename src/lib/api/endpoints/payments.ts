import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiRequest } from '@/lib/api/client';
import type { components, operations } from '@/lib/api/types';

import { buildQuery } from './financeQuery';

type Schemas = components['schemas'];

export type AdminOrder = Schemas['AdminOrderOut'];
export type AdminOrderDetail = Schemas['AdminOrderDetailOut'];
export type AdminOrderPage = Schemas['Paged_AdminOrderOut_'];
export type RefundBody = Schemas['RefundRequest'];
export type RefundResult = Schemas['RefundResultOut'];
export type AdminSubscription = Schemas['AdminSubscriptionOut'];
export type AdminSubscriptionPage = Schemas['Paged_AdminSubscriptionOut_'];
export type AdminPayout = Schemas['PayoutOut'];
export type AdminPayoutPage = Schemas['Paged_PayoutOut_'];

export type OrderFilters = NonNullable<
  operations['list_orders_api_v1_admin_orders_get']['parameters']['query']
>;
export type SubscriptionFilters = NonNullable<
  operations['list_subscriptions_api_v1_admin_subscriptions_get']['parameters']['query']
>;
export type AdminRefund = Schemas['AdminRefundRow'];
export type AdminRefundPage = Schemas['Paged_AdminRefundRow_'];
export type AdminInvoice = Schemas['AdminInvoiceRow'];
export type AdminInvoicePage = Schemas['Paged_AdminInvoiceRow_'];
export type InvoiceDownload = Schemas['InvoiceDownloadOut'];
export type QueuePayoutBody = Schemas['QueuePayout'];
export type CancelSubscriptionBody = Schemas['CancelSubscriptionRequest'];
export type RefundFilters = NonNullable<
  operations['list_refunds_api_v1_admin_refunds_get']['parameters']['query']
>;
export type InvoiceFilters = NonNullable<
  operations['list_invoices_api_v1_admin_invoices_get']['parameters']['query']
>;
export type PayoutFilters = NonNullable<
  operations['list_payouts_api_v1_admin_payouts_get']['parameters']['query']
>;

export const paymentKeys = {
  orders: (filters: OrderFilters) => ['admin', 'orders', filters] as const,
  order: (orderId: string) => ['admin', 'orders', 'detail', orderId] as const,
  subscriptions: (filters: SubscriptionFilters) => ['admin', 'subscriptions', filters] as const,
  payouts: (filters: PayoutFilters) => ['admin', 'payouts', filters] as const,
  refunds: (filters: RefundFilters) => ['admin', 'refunds', filters] as const,
  invoices: (filters: InvoiceFilters) => ['admin', 'invoices', filters] as const,
};

export const paymentsApi = {
  orders: (filters: OrderFilters, signal?: AbortSignal) =>
    apiRequest<AdminOrderPage>(`/admin/orders${buildQuery(filters)}`, { signal }),

  order: (orderId: string, signal?: AbortSignal) =>
    apiRequest<AdminOrderDetail>(`/admin/orders/${orderId}`, { signal }),

  refund: (orderId: string, body: RefundBody) =>
    apiRequest<RefundResult>(`/admin/orders/${orderId}/refund`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  subscriptions: (filters: SubscriptionFilters, signal?: AbortSignal) =>
    apiRequest<AdminSubscriptionPage>(`/admin/subscriptions${buildQuery(filters)}`, { signal }),

  payouts: (filters: PayoutFilters, signal?: AbortSignal) =>
    apiRequest<AdminPayoutPage>(`/admin/payouts${buildQuery(filters)}`, { signal }),

  refunds: (filters: RefundFilters, signal?: AbortSignal) =>
    apiRequest<AdminRefundPage>(`/admin/refunds${buildQuery(filters)}`, { signal }),

  invoices: (filters: InvoiceFilters, signal?: AbortSignal) =>
    apiRequest<AdminInvoicePage>(`/admin/invoices${buildQuery(filters)}`, { signal }),

  invoiceDownload: (invoiceId: string) =>
    apiRequest<InvoiceDownload>(`/admin/invoices/${invoiceId}/download`),

  /** One Idempotency-Key per dialog open: a retry of the same submit never queues two payouts. */
  queuePayout: (body: Omit<QueuePayoutBody, 'action'>, idempotencyKey: string) =>
    apiRequest<AdminPayout>('/admin/payouts', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify({ action: 'queue', ...body } satisfies QueuePayoutBody),
    }),

  cancelSubscription: (subscriptionId: string, body: CancelSubscriptionBody) =>
    apiRequest<AdminSubscription>(`/admin/subscriptions/${subscriptionId}/cancel`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  markPayoutPaid: (payoutId: string, reference: string) =>
    apiRequest<AdminPayout>('/admin/payouts', {
      method: 'POST',
      body: JSON.stringify({ action: 'mark_paid', payout_id: payoutId, reference }),
    }),
};

export function useAdminOrders(filters: OrderFilters) {
  return useQuery({
    queryKey: paymentKeys.orders(filters),
    queryFn: ({ signal }) => paymentsApi.orders(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useAdminOrder(orderId: string | null) {
  return useQuery({
    queryKey: paymentKeys.order(orderId ?? ''),
    queryFn: ({ signal }) => paymentsApi.order(orderId as string, signal),
    enabled: Boolean(orderId),
  });
}

export function useRefundOrder(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: RefundBody) => paymentsApi.refund(orderId, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] }),
  });
}

export function useAdminSubscriptions(filters: SubscriptionFilters) {
  return useQuery({
    queryKey: paymentKeys.subscriptions(filters),
    queryFn: ({ signal }) => paymentsApi.subscriptions(filters, signal),
    placeholderData: keepPreviousData,
  });
}

/** `total` only: used by KPI tiles (page_size 1 keeps the response tiny). */
export function useSubscriptionTotal(filters: SubscriptionFilters) {
  const query = { ...filters, page: 1, page_size: 1 };
  return useQuery({
    queryKey: ['admin', 'subscriptions', 'total', query] as const,
    queryFn: ({ signal }) => paymentsApi.subscriptions(query, signal).then((page) => page.total),
    staleTime: 60_000,
  });
}

export function useOrderTotal(filters: OrderFilters) {
  const query = { ...filters, page: 1, page_size: 1 };
  return useQuery({
    queryKey: ['admin', 'orders', 'total', query] as const,
    queryFn: ({ signal }) => paymentsApi.orders(query, signal).then((page) => page.total),
    staleTime: 60_000,
  });
}

export function useAdminPayouts(filters: PayoutFilters) {
  return useQuery({
    queryKey: paymentKeys.payouts(filters),
    queryFn: ({ signal }) => paymentsApi.payouts(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useMarkPayoutPaid() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ payoutId, reference }: { payoutId: string; reference: string }) =>
      paymentsApi.markPayoutPaid(payoutId, reference),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'payouts'] }),
  });
}

export function useAdminRefunds(filters: RefundFilters) {
  return useQuery({
    queryKey: paymentKeys.refunds(filters),
    queryFn: ({ signal }) => paymentsApi.refunds(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useAdminInvoices(filters: InvoiceFilters) {
  return useQuery({
    queryKey: paymentKeys.invoices(filters),
    queryFn: ({ signal }) => paymentsApi.invoices(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useInvoiceDownload() {
  return useMutation({ mutationFn: (invoiceId: string) => paymentsApi.invoiceDownload(invoiceId) });
}

export function useQueuePayout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      body,
      idempotencyKey,
    }: {
      body: Omit<QueuePayoutBody, 'action'>;
      idempotencyKey: string;
    }) => paymentsApi.queuePayout(body, idempotencyKey),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'payouts'] }),
  });
}

export function useCancelSubscription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ subscriptionId, reason }: { subscriptionId: string; reason: string }) =>
      paymentsApi.cancelSubscription(subscriptionId, { reason }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'subscriptions'] }),
  });
}
