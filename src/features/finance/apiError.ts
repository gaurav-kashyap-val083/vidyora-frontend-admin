import { ApiClientError } from '@/lib/api/client';

/** User-facing copy for finance error codes; anything else falls back to the API's own message. */
const FINANCE_ERROR_COPY: Record<string, string> = {
  ADMIN_ROLE_INSUFFICIENT: 'Only finance and super admin accounts can do this.',
  ORDER_NOT_REFUNDABLE: 'This order can’t be refunded in its current state.',
  ORDER_REFUNDED: 'This order has already been fully refunded.',
  REFUND_AMOUNT_INVALID: 'That refund is more than what’s left to refund on this order.',
  REFUND_GATEWAY_FAILED: 'The payment gateway declined the refund. Nothing was changed; try again.',
  PLAN_KEY_TAKEN: 'A plan with this key already exists. Pick a different key.',
  PLAN_FEATURE_UNKNOWN: 'One of these features isn’t in the feature catalogue.',
  PLAN_FEATURE_INVALID: 'One of these feature values isn’t valid for its type.',
  PLAN_FREE_REQUIRED: 'The free plan has to stay free. Its prices must be zero.',
  COUPON_CODE_TAKEN: 'That coupon code is already in use.',
  COUPON_DATES_INVALID: 'The coupon’s end date must be after its start date.',
  COUPON_LIMIT_INVALID: 'Check the redemption limits. They don’t add up.',
  COUPON_PLAN_UNKNOWN: 'One of the selected plans no longer exists.',
  CHANNEL_HAS_PAID_SUBSCRIPTION:
    'This channel has a paid subscription. Cancel it before applying an override.',
  OVERRIDE_EXPIRY_INVALID: 'The expiry has to be in the future.',
  PAYOUT_NOT_PENDING: 'This payout is no longer pending.',
  PAYOUT_ACCOUNT_MISSING: 'This channel hasn’t added a payout account yet, so it can’t be paid.',
  PAYOUT_NOTHING_AVAILABLE:
    'Nothing is available to pay out for this channel in that currency right now.',
  IDEMPOTENCY_IN_PROGRESS: 'This payout is already being processed. Check the queue in a moment.',
  SUBSCRIPTION_OVERRIDE: 'Complimentary plans end through the plan override, not here.',
  SUBSCRIPTION_NOT_CANCELABLE: 'This subscription isn’t active, so there’s nothing to cancel.',
  REPORT_RANGE_INVALID: 'Pick a range of up to 366 days, with the start before the end.',
};

export interface DescribedApiError {
  message: string;
  requestId?: string;
  code?: string;
}

export function describeApiError(error: unknown): DescribedApiError {
  if (error instanceof ApiClientError) {
    return {
      message: FINANCE_ERROR_COPY[error.code] ?? error.message,
      requestId: error.requestId === 'unknown' ? undefined : error.requestId,
      code: error.code,
    };
  }
  return { message: 'Something went wrong. Check your connection and try again.' };
}
