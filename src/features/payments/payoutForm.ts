import { z } from 'zod';

import { describeApiError } from '@/features/finance/apiError';
import { ApiClientError } from '@/lib/api/client';
import { formatMoney, parseMajorToMinor, SUPPORTED_CURRENCIES } from '@/lib/utils/money';

/** QueuePayout.amount_minor is capped at 1,000,000,000 minor units by the API. */
export const MAX_PAYOUT_MINOR = 1_000_000_000;

export const payoutSchema = z
  .object({
    channel_id: z.string().min(1, 'Choose the channel to pay.'),
    currency: z.enum(SUPPORTED_CURRENCIES),
    /** Major units as typed. Empty means "the full available balance". */
    amount: z.string().trim(),
  })
  .superRefine((values, ctx) => {
    if (values.amount === '') return;
    const minor = parseMajorToMinor(values.amount, values.currency);
    if (minor === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['amount'],
        message: 'Enter a valid amount, for example 1499.50.',
      });
    } else if (minor <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['amount'],
        message: 'The amount has to be more than zero.',
      });
    } else if (minor > MAX_PAYOUT_MINOR) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['amount'],
        message: 'That is more than a single payout can be.',
      });
    }
  });

export type PayoutFormValues = z.infer<typeof payoutSchema>;

/** `null` means "pay out everything that is available". */
export function payoutAmountMinor(values: PayoutFormValues): number | null {
  return values.amount === '' ? null : parseMajorToMinor(values.amount, values.currency);
}

/**
 * The API rejects an amount above the payable balance with "Only <minor> <CUR> is available to pay
 * out." Re-state that in formatted money so the admin can correct the amount.
 */
export function payoutErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError && error.code === 'PAYOUT_EXCEEDS_BALANCE') {
    const match = /Only (\d+) ([A-Z]{3}) is available/.exec(error.message);
    if (match) {
      return `That is more than this channel can be paid right now. Only ${formatMoney(
        Number(match[1]),
        match[2],
      )} is available after payouts already queued.`;
    }
    return 'That is more than this channel can be paid right now. Lower the amount or leave it empty to pay the full available balance.';
  }
  return describeApiError(error).message;
}
