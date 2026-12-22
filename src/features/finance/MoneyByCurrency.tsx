import { formatMoney, type CurrencyTotal } from '@/lib/utils/money';

/** One line per currency. Totals are never summed across currencies. */
export function MoneyByCurrency({
  totals,
  empty = '—',
}: {
  totals: CurrencyTotal[];
  empty?: string;
}) {
  if (totals.length === 0) return <span>{empty}</span>;
  return (
    <span className="flex flex-col">
      {totals.map((total) => (
        <span key={total.currency} className="tabular-nums">
          {formatMoney(total.minor, total.currency)}
        </span>
      ))}
    </span>
  );
}
