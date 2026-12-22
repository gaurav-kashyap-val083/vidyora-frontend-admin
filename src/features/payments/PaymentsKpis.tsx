import { subDays, format } from 'date-fns';
import { useMemo } from 'react';

import { KpiCard } from '@/components/data/KpiCard';
import { MoneyByCurrency } from '@/features/finance/MoneyByCurrency';
import { parseRevenueRows } from '@/features/reports/reportRows';
import { useOrderTotal, useSubscriptionTotal } from '@/lib/api/endpoints/payments';
import { useAdminReport } from '@/lib/api/endpoints/reports';
import { totalsByCurrency } from '@/lib/utils/money';

const ISO = 'yyyy-MM-dd';

export function PaymentsKpis() {
  const range = useMemo(() => {
    const now = new Date();
    return { from: format(subDays(now, 29), ISO), to: format(now, ISO) };
  }, []);
  const revenue = useAdminReport('revenue', range);
  const failed = useOrderTotal({ status: 'failed', from: range.from, to: range.to });
  const pastDue = useSubscriptionTotal({ status: 'past_due' });

  const rows = useMemo(() => parseRevenueRows(revenue.data?.rows ?? []), [revenue.data]);
  const gross = totalsByCurrency(rows, (r) => ({ currency: r.currency, minor: r.gross_minor }));
  const refunds = totalsByCurrency(rows, (r) => ({
    currency: r.currency,
    minor: r.refunded_minor,
  }));
  const unavailable = <span className="text-fg-muted">—</span>;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label="Gross (30d)"
        loading={revenue.isLoading}
        value={revenue.isError ? unavailable : <MoneyByCurrency totals={gross} />}
        hint="Per currency, never combined"
      />
      <KpiCard
        label="Refunds (30d)"
        loading={revenue.isLoading}
        value={revenue.isError ? unavailable : <MoneyByCurrency totals={refunds} />}
      />
      <KpiCard
        label="Failed payments (30d)"
        loading={failed.isLoading}
        value={failed.isError ? unavailable : failed.data}
      />
      <KpiCard
        label="Past due subscriptions"
        loading={pastDue.isLoading}
        value={pastDue.isError ? unavailable : pastDue.data}
      />
    </div>
  );
}
