import type { AdminPlan, AdminPlanPrice } from '@/lib/api/endpoints/plans';

export type PriceInterval = 'month' | 'year';

export function isCurrentPrice(price: AdminPlanPrice, now: Date = new Date()): boolean {
  return new Date(price.valid_from) <= now && (!price.valid_to || new Date(price.valid_to) > now);
}

/** Prices serving new buyers today for one interval, one per currency. */
export function currentPrices(
  plan: AdminPlan,
  interval: PriceInterval,
  now: Date = new Date(),
): AdminPlanPrice[] {
  return plan.prices
    .filter((price) => price.interval === interval && isCurrentPrice(price, now))
    .sort((a, b) => a.currency.localeCompare(b.currency));
}

/** Full history, newest first, so the admin sees valid_from / valid_to of every version. */
export function priceHistory(plan: AdminPlan): AdminPlanPrice[] {
  return [...plan.prices].sort(
    (a, b) =>
      a.currency.localeCompare(b.currency) ||
      a.interval.localeCompare(b.interval) ||
      new Date(b.valid_from).getTime() - new Date(a.valid_from).getTime(),
  );
}
