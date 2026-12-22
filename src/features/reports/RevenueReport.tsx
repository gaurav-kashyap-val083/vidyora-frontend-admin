import type { ColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

import { DataTable } from '@/components/data/DataTable';
import { KpiCard } from '@/components/data/KpiCard';
import { LineChart } from '@/components/data/LineChart';
import { ChartCard } from '@/components/data/ChartCard';
import type { ReportRange } from '@/lib/api/endpoints/reports';
import { formatMoney, formatMoneyCompact } from '@/lib/utils/money';

import { ReportSection } from './ReportSection';
import { groupByCurrency, parseRevenueRows, type RevenueRow } from './reportRows';

const sum = (rows: RevenueRow[], pick: (row: RevenueRow) => number) =>
  rows.reduce((total, row) => total + pick(row), 0);

function RevenueCurrency({ currency, rows }: { currency: string; rows: RevenueRow[] }) {
  const columns = useMemo<ColumnDef<RevenueRow>[]>(
    () => [
      { id: 'day', header: 'Day', cell: ({ row }) => row.original.day },
      { id: 'orders', header: 'Orders', cell: ({ row }) => row.original.orders },
      ...(
        [
          ['gross', 'Gross', (r: RevenueRow) => r.gross_minor],
          ['discount', 'Discounts', (r: RevenueRow) => r.discount_minor],
          ['tax', 'Tax', (r: RevenueRow) => r.tax_minor],
          ['refunded', 'Refunds', (r: RevenueRow) => r.refunded_minor],
          ['net', 'Net', (r: RevenueRow) => r.net_minor],
        ] as const
      ).map(([id, header, pick]): ColumnDef<RevenueRow> => ({
        id,
        header,
        cell: ({ row }) => (
          <span className="tabular-nums">{formatMoney(pick(row.original), currency)}</span>
        ),
      })),
    ],
    [currency],
  );
  const gross = sum(rows, (r) => r.gross_minor);
  const refunds = sum(rows, (r) => r.refunded_minor);
  const format = (minor: number) => formatMoneyCompact(minor, currency);

  return (
    <section aria-label={`Revenue in ${currency}`} className="space-y-4">
      <h2 className="font-display text-lg font-semibold text-fg">{currency}</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Gross" value={formatMoney(gross, currency)} />
        <KpiCard label="Refunds" value={formatMoney(refunds, currency)} />
        <KpiCard label="Net" value={formatMoney(gross - refunds, currency)} />
        <KpiCard label="Orders" value={sum(rows, (r) => r.orders)} />
      </div>
      <ChartCard title={`Daily revenue (${currency})`}>
        <LineChart
          ariaLabel={`Daily gross and net revenue in ${currency}`}
          data={rows.map((row) => ({
            day: row.day,
            gross: row.gross_minor,
            net: row.net_minor,
          }))}
          xKey="day"
          series={[
            { key: 'gross', label: 'Gross' },
            { key: 'net', label: 'Net' },
          ]}
          valueFormatter={format}
        />
      </ChartCard>
      <DataTable
        caption={`Revenue by day in ${currency}`}
        data={rows}
        columns={columns}
        getRowId={(row) => `${row.day}-${row.currency}`}
        enableColumnVisibility={false}
        scrollClassName="max-h-96"
      />
    </section>
  );
}

export function RevenueReport({ range }: { range: ReportRange }) {
  return (
    <ReportSection report="revenue" range={range}>
      {(data) => (
        <div className="space-y-8">
          {groupByCurrency(parseRevenueRows(data.rows)).map(([currency, rows]) => (
            <RevenueCurrency key={currency} currency={currency} rows={rows} />
          ))}
        </div>
      )}
    </ReportSection>
  );
}
