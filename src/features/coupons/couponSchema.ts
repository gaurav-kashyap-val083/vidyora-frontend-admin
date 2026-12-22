import { z } from 'zod';

import type { CouponCreateBody } from '@/lib/api/endpoints/coupons';
import { parseMajorToMinor, SUPPORTED_CURRENCIES } from '@/lib/utils/money';

export const APPLIES_TO_OPTIONS = [
  { value: 'plans', label: 'Creator plans' },
  { value: 'courses', label: 'Courses' },
  { value: 'memberships', label: 'Memberships' },
  { value: 'all', label: 'Everything' },
] as const;

export const DURATION_OPTIONS = [
  { value: 'once', label: 'Once (first payment)' },
  { value: 'repeating', label: 'For a number of months' },
  { value: 'forever', label: 'Forever' },
] as const;

const wholeNumber = (text: string) => /^\d+$/.test(text.trim());

export const couponCreateSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{4,20}$/, 'Use 4-20 characters: letters A-Z and digits 0-9.'),
    discount_type: z.enum(['percent', 'fixed']),
    percent_off: z.string(),
    amount: z.string(),
    currency: z.enum(SUPPORTED_CURRENCIES),
    applies_to: z.enum(['plans', 'courses', 'memberships', 'all']),
    plan_ids: z.array(z.string()),
    duration: z.enum(['once', 'repeating', 'forever']),
    duration_months: z.string(),
    max_redemptions: z.string(),
    per_user_limit: z
      .number({ error: 'Enter a limit from 1 to 100.' })
      .int('Use a whole number.')
      .min(1, 'Enter a limit from 1 to 100.')
      .max(100, 'Enter a limit from 1 to 100.'),
    first_purchase_only: z.boolean(),
    valid_from: z.string(),
    valid_to: z.string(),
  })
  .superRefine((values, ctx) => {
    const fail = (path: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [path], message });

    if (values.discount_type === 'percent') {
      const percent = Number(values.percent_off);
      if (!wholeNumber(values.percent_off) || percent < 1 || percent > 100) {
        fail('percent_off', 'Enter a whole percentage from 1 to 100.');
      }
    } else {
      const minor = parseMajorToMinor(values.amount, values.currency);
      if (minor === null || minor <= 0) {
        fail('amount', `Enter an amount in ${values.currency}, like 100 or 99.50.`);
      }
    }
    if (values.duration === 'repeating') {
      const months = Number(values.duration_months);
      if (!wholeNumber(values.duration_months) || months < 1 || months > 36) {
        fail('duration_months', 'Enter 1 to 36 months.');
      }
    }
    if (values.max_redemptions.trim() !== '') {
      const max = Number(values.max_redemptions);
      if (!wholeNumber(values.max_redemptions) || max < 1 || max > 10_000_000) {
        fail('max_redemptions', 'Enter a whole number of at least 1, or leave empty for no cap.');
      }
    }
    if (values.valid_from && values.valid_to && values.valid_to <= values.valid_from) {
      fail('valid_to', 'The end date must be after the start date.');
    }
  });

export type CouponCreateValues = z.infer<typeof couponCreateSchema>;

export const EMPTY_COUPON: CouponCreateValues = {
  code: '',
  discount_type: 'percent',
  percent_off: '',
  amount: '',
  currency: 'INR',
  applies_to: 'plans',
  plan_ids: [],
  duration: 'once',
  duration_months: '',
  max_redemptions: '',
  per_user_limit: 1,
  first_purchase_only: false,
  valid_from: '',
  valid_to: '',
};

const toIso = (local: string) => (local ? new Date(local).toISOString() : null);

/** Values are already validated; this only maps form text to the API body. */
export function toCouponCreateBody(values: CouponCreateValues): CouponCreateBody {
  const percent = values.discount_type === 'percent';
  const planScoped = values.applies_to === 'plans' || values.applies_to === 'all';
  return {
    code: values.code,
    discount_type: values.discount_type,
    percent_off: percent ? Number(values.percent_off) : null,
    amount_off_minor: percent ? null : parseMajorToMinor(values.amount, values.currency),
    currency: percent ? null : values.currency,
    applies_to: values.applies_to,
    plan_ids: planScoped && values.plan_ids.length > 0 ? values.plan_ids : null,
    duration: values.duration,
    duration_months: values.duration === 'repeating' ? Number(values.duration_months) : null,
    max_redemptions: values.max_redemptions.trim() ? Number(values.max_redemptions) : null,
    per_user_limit: values.per_user_limit,
    first_purchase_only: values.first_purchase_only,
    valid_from: toIso(values.valid_from),
    valid_to: toIso(values.valid_to),
  };
}
