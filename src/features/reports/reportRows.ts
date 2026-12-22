import type { ReportOut } from '@/lib/api/endpoints/reports';

/** The report endpoint returns loosely typed rows; these parsers give each report a typed shape. */
type RawRow = ReportOut['rows'][number];

const text = (value: unknown): string => (typeof value === 'string' ? value : String(value ?? ''));
const count = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export interface RevenueRow {
  day: string;
  currency: string;
  orders: number;
  gross_minor: number;
  tax_minor: number;
  discount_minor: number;
  refunded_minor: number;
  net_minor: number;
}

export interface MrrRow {
  currency: string;
  plan: string;
  subscriptions: number;
  mrr_minor: number;
}

export interface ChurnRow {
  plan: string;
  active_at_start: number;
  churned: number;
  churn_rate_pct: number;
}

export interface PlanDistributionRow {
  plan: string;
  plan_name: string;
  channels: number;
  share_pct: number;
}

export interface TopCreatorRow {
  currency: string;
  rank: number;
  channel_id: string;
  handle: string;
  name: string;
  sales_minor: number;
  platform_fee_minor: number;
  refunds_minor: number;
  net_minor: number;
}

export interface PayoutReportRow {
  status: string;
  currency: string;
  payouts: number;
  amount_minor: number;
}

export const parseRevenueRows = (rows: readonly RawRow[]): RevenueRow[] =>
  rows.map((row) => ({
    day: text(row.day),
    currency: text(row.currency),
    orders: count(row.orders),
    gross_minor: count(row.gross_minor),
    tax_minor: count(row.tax_minor),
    discount_minor: count(row.discount_minor),
    refunded_minor: count(row.refunded_minor),
    net_minor: count(row.net_minor),
  }));

export const parseMrrRows = (rows: readonly RawRow[]): MrrRow[] =>
  rows.map((row) => ({
    currency: text(row.currency),
    plan: text(row.plan),
    subscriptions: count(row.subscriptions),
    mrr_minor: count(row.mrr_minor),
  }));

export const parseChurnRows = (rows: readonly RawRow[]): ChurnRow[] =>
  rows.map((row) => ({
    plan: text(row.plan),
    active_at_start: count(row.active_at_start),
    churned: count(row.churned),
    churn_rate_pct: count(row.churn_rate_pct),
  }));

export const parsePlanDistributionRows = (rows: readonly RawRow[]): PlanDistributionRow[] =>
  rows.map((row) => ({
    plan: text(row.plan),
    plan_name: text(row.plan_name),
    channels: count(row.channels),
    share_pct: count(row.share_pct),
  }));

export const parseTopCreatorRows = (rows: readonly RawRow[]): TopCreatorRow[] =>
  rows.map((row) => ({
    currency: text(row.currency),
    rank: count(row.rank),
    channel_id: text(row.channel_id),
    handle: text(row.handle),
    name: text(row.name),
    sales_minor: count(row.sales_minor),
    platform_fee_minor: count(row.platform_fee_minor),
    refunds_minor: count(row.refunds_minor),
    net_minor: count(row.net_minor),
  }));

export const parsePayoutReportRows = (rows: readonly RawRow[]): PayoutReportRow[] =>
  rows.map((row) => ({
    status: text(row.status),
    currency: text(row.currency),
    payouts: count(row.payouts),
    amount_minor: count(row.amount_minor),
  }));

/** Groups rows by currency so charts and tables never mix currencies. */
export function groupByCurrency<T extends { currency: string }>(
  rows: readonly T[],
): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const row of rows) groups.set(row.currency, [...(groups.get(row.currency) ?? []), row]);
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}
