/** Money helpers. The API always sends integer minor units plus an ISO currency code. */

const LOCALE_BY_CURRENCY: Record<string, string> = { INR: 'en-IN', USD: 'en-US' };

export const SUPPORTED_CURRENCIES = ['INR', 'USD'] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

function localeFor(currency: string): string {
  return LOCALE_BY_CURRENCY[currency] ?? 'en-US';
}

/** Decimal places of the currency's minor unit (2 for INR/USD, 0 for JPY...). */
export function currencyFractionDigits(currency: string): number {
  return (
    new Intl.NumberFormat(localeFor(currency), {
      style: 'currency',
      currency,
    }).resolvedOptions().maximumFractionDigits ?? 2
  );
}

export function minorToMajor(minor: number, currency: string): number {
  return minor / 10 ** currencyFractionDigits(currency);
}

/** "₹1,499.00" from (149900, "INR"). Never call this with a mixed-currency sum. */
export function formatMoney(minor: number, currency: string): string {
  return new Intl.NumberFormat(localeFor(currency), { style: 'currency', currency }).format(
    minorToMajor(minor, currency),
  );
}

/** Compact axis ticks, e.g. "₹1.5L" / "$12K". */
export function formatMoneyCompact(minor: number, currency: string): string {
  return new Intl.NumberFormat(localeFor(currency), {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(minorToMajor(minor, currency));
}

/**
 * Parses what an admin typed ("1499", "1,499.50") into minor units without float maths.
 * Returns null when the text is not a valid non-negative amount for the currency.
 */
export function parseMajorToMinor(text: string, currency: string): number | null {
  const cleaned = text.trim().replace(/,/g, '');
  const digits = currencyFractionDigits(currency);
  const pattern = new RegExp(`^\\d+(\\.\\d{1,${Math.max(digits, 1)}})?$`);
  if (!pattern.test(cleaned) || (digits === 0 && cleaned.includes('.'))) return null;
  const [whole, fraction = ''] = cleaned.split('.');
  const minor = Number(whole + fraction.padEnd(digits, '0'));
  return Number.isSafeInteger(minor) ? minor : null;
}

/** Major-unit text for form inputs ("1499.00") from minor units. */
export function minorToInputText(minor: number, currency: string): string {
  return minorToMajor(minor, currency).toFixed(currencyFractionDigits(currency));
}

export interface CurrencyTotal {
  currency: string;
  minor: number;
}

/** Sums per currency; the result never combines two currencies. Sorted by currency code. */
export function totalsByCurrency<T>(
  rows: readonly T[],
  pick: (row: T) => { currency: string; minor: number } | null,
): CurrencyTotal[] {
  const totals = new Map<string, number>();
  for (const row of rows) {
    const value = pick(row);
    if (!value) continue;
    totals.set(value.currency, (totals.get(value.currency) ?? 0) + value.minor);
  }
  return [...totals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([currency, minor]) => ({ currency, minor }));
}
