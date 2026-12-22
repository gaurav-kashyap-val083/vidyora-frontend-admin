import type { ColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

import { BarChart } from '@/components/data/BarChart';
import { ChartCard } from '@/components/data/ChartCard';
import { DataTable } from '@/components/data/DataTable';
import { StatusPill } from '@/components/ui/StatusPill';
import type { ReportRange } from '@/lib/api/endpoints/reports';
import { formatMoney, formatMoneyCompact } from '@/lib/utils/money';

import { ReportSection } from './ReportSection';
import { groupByCurrency, parsePayoutReportRows, type PayoutReportRow } from './reportRows';

function PayoutsCurrency({ currency, rows }: { currency: string; rows: PayoutReportRow[] }) {
  const columns = useMemo<ColumnDef<PayoutReportRow>[]>(
    () => [
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      { id: 'count', header: 'Payouts', cell: ({ row }) => row.original.payouts },
      {
        id: 'amount',
        header: 'Amount',
        cell: ({ row }) => (
          <span className="tabular-nums">{formatMoney(row.original.amount_minor, currency)}</span>
        ),
      },
    ],
    [currency],
  );

  return (
    <section aria-label={`Payouts in ${currency}`} className="space-y-4">
      <h2 className="font-display text-lg font-semibold text-fg">{currency}</h2>
      <ChartCard title={`Payouts by status (${currency})`}>
        <BarChart
          ariaLabel={`Payout amounts by status in ${currency}`}
          data={rows.map((row) => ({ status: row.status, amount: row.amount_minor }))}
          xKey="status"
          series={[{ key: 'amount', label: 'Amount' }]}
          valueFormatter={(minor) => formatMoneyCompact(minor, currency)}
        />
      </ChartCard>
      <DataTable
        caption={`Payouts in ${currency}`}
        data={rows}
        columns={columns}
        getRowId={(row) => `${row.currency}-${row.status}`}
        enableColumnVisibility={false}
      />
    </section>
  );
}

export function PayoutsReport({ range }: { range: ReportRange }) {
  return (
    <ReportSection report="payouts" range={range}>
      {(data) => (
        <div className="space-y-8">
          {groupByCurrency(parsePayoutReportRows(data.rows)).map(([currency, rows]) => (
            <PayoutsCurrency key={currency} currency={currency} rows={rows} />
          ))}
        </div>
      )}
    </ReportSection>
  );
}
