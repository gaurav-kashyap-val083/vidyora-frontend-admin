import type { Coupon } from '@/lib/api/endpoints/coupons';
import { formatMoney } from '@/lib/utils/money';

export function describeDiscount(coupon: Coupon): string {
  if (coupon.discount_type === 'percent') return `${coupon.percent_off ?? 0}% off`;
  if (coupon.amount_off_minor && coupon.currency) {
    return `${formatMoney(coupon.amount_off_minor, coupon.currency)} off`;
  }
  return '—';
}

export function describeAppliesTo(coupon: Coupon, planNames: Map<string, string>): string {
  const scope =
    { plans: 'Creator plans', courses: 'Courses', memberships: 'Memberships', all: 'Everything' }[
      coupon.applies_to
    ] ?? coupon.applies_to;
  if (!coupon.plan_ids || coupon.plan_ids.length === 0) return scope;
  return `${scope}: ${coupon.plan_ids.map((id) => planNames.get(id) ?? 'Unknown plan').join(', ')}`;
}

export function describeDuration(coupon: Coupon): string {
  if (coupon.duration === 'repeating') return `${coupon.duration_months ?? 0} months`;
  return coupon.duration === 'forever' ? 'Forever' : 'Once';
}

export type CouponState = 'active' | 'inactive' | 'expired' | 'scheduled' | 'used_up';

export function couponState(coupon: Coupon, now: Date = new Date()): CouponState {
  if (!coupon.is_active) return 'inactive';
  if (coupon.valid_to && new Date(coupon.valid_to) <= now) return 'expired';
  if (new Date(coupon.valid_from) > now) return 'scheduled';
  if (coupon.max_redemptions && coupon.redemption_count >= coupon.max_redemptions) return 'used_up';
  return 'active';
}
