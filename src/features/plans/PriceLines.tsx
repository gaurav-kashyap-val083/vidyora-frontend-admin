import type { AdminPlan } from '@/lib/api/endpoints/plans';
import { formatMoney } from '@/lib/utils/money';

import { currentPrices, type PriceInterval } from './planPrices';

/** Current price per currency for one interval, one line each. */
export function PriceLines({ plan, interval }: { plan: AdminPlan; interval: PriceInterval }) {
  const prices = currentPrices(plan, interval);
  if (prices.length === 0) return <span className="text-fg-muted">Not priced</span>;
  return (
    <span className="flex flex-col tabular-nums">
      {prices.map((price) => (
        <span key={price.id}>
          {price.amount_minor === 0
            ? `Free (${price.currency})`
            : formatMoney(price.amount_minor, price.currency)}
        </span>
      ))}
    </span>
  );
}
