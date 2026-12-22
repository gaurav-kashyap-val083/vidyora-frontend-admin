import type { AdminOrderDetail } from '@/lib/api/endpoints/payments';

/** Refunds still counting against the order (a failed refund returns nothing to the buyer). */
export function refundedSoFar(order: Pick<AdminOrderDetail, 'refunds'>): number {
  return order.refunds
    .filter((refund) => refund.status !== 'failed')
    .reduce((sum, refund) => sum + refund.amount_minor, 0);
}
