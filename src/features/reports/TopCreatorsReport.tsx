import type { ColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

import { BarChart } from '@/components/data/BarChart';
import { ChartCard } from '@/components/data/ChartCard';
import { DataTable } from '@/components/data/DataTable';
import type { ReportRange } from '@/lib/api/endpoints/reports';
import { formatMoney, formatMoneyCompact } from '@/lib/utils/money';

import { ReportSection } from './ReportSection';
import { groupByCurrency, parseTopCreatorRows, type TopCreatorRow } from './reportRows';

function TopCreatorsCurrency({ currency, rows }: { currency: string; rows: TopCreatorRow[] }) {
  const columns = useMemo<ColumnDef<TopCreatorRow>[]>(() => {
    const money = (id: string, header: string, pick: (row: TopCreatorRow) => number) =>
      ({
        id,
        header,
        cell: ({ row }) => (
          <span className="tabular-nums">{formatMoney(pick(row.original), currency)}</span>
        ),
      }) satisfies ColumnDef<TopCreatorRow>;
    return [
      { id: 'rank', header: '#', cell: ({ row }) => row.original.rank },
      {
        id: 'creator',
        header: 'Creator',
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="font-medium text-fg">{row.original.name}</p>
            <p className="text-xs text-fg-muted">@{row.original.handle}</p>
          </div>
        ),
      },
      money('sales', 'Sales', (r) => r.sales_minor),
      money('fee', 'Platform fee', (r) => r.platform_fee_minor),
      money('refunds', 'Refunds', (r) => r.refunds_minor),
      money('net', 'Net to creator', (r) => r.net_minor),
    ];
  }, [currency]);

  return (
    <section aria-label={`Top creators in ${currency}`} className="space-y-4">
      <h2 className="font-display text-lg font-semibold text-fg">{currency}</h2>
      <ChartCard title={`Net earnings by creator (${currency})`}>
        <BarChart
          ariaLabel={`Net earnings of the top creators in ${currency}`}
          data={rows.map((row) => ({ creator: `@${row.handle}`, net: row.net_minor }))}
          xKey="creator"
          series={[{ key: 'net', label: 'Net to creator' }]}
          valueFormatter={(minor) => formatMoneyCompact(minor, currency)}
        />
      </ChartCard>
      <DataTable
        caption={`Top creators in ${currency}`}
        data={rows}
        columns={columns}
        getRowId={(row) => `${row.currency}-${row.channel_id}`}
        enableColumnVisibility={false}
        scrollClassName="max-h-96"
      />
    </section>
  );
}

export function TopCreatorsReport({ range }: { range: ReportRange }) {
  return (
    <ReportSection report="top-creators" range={range} note="Top 20 creators per currency.">
      {(data) => (
        <div className="space-y-8">
          {groupByCurrency(parseTopCreatorRows(data.rows)).map(([currency, rows]) => (
            <TopCreatorsCurrency key={currency} currency={currency} rows={rows} />
          ))}
        </div>
      )}
    </ReportSection>
  );
}
