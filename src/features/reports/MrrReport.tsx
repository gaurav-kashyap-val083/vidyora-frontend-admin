import type { ColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

import { BarChart } from '@/components/data/BarChart';
import { ChartCard } from '@/components/data/ChartCard';
import { DataTable } from '@/components/data/DataTable';
import { KpiCard } from '@/components/data/KpiCard';
import type { ReportRange } from '@/lib/api/endpoints/reports';
import { formatMoney, formatMoneyCompact } from '@/lib/utils/money';

import { ReportSection } from './ReportSection';
import { groupByCurrency, parseMrrRows, type MrrRow } from './reportRows';

function MrrCurrency({ currency, rows }: { currency: string; rows: MrrRow[] }) {
  const columns = useMemo<ColumnDef<MrrRow>[]>(
    () => [
      {
        id: 'plan',
        header: 'Plan',
        cell: ({ row }) => <span className="capitalize">{row.original.plan}</span>,
      },
      { id: 'subs', header: 'Paying subscriptions', cell: ({ row }) => row.original.subscriptions },
      {
        id: 'mrr',
        header: 'MRR',
        cell: ({ row }) => (
          <span className="tabular-nums">{formatMoney(row.original.mrr_minor, currency)}</span>
        ),
      },
      {
        id: 'arpu',
        header: 'ARPU',
        cell: ({ row }) => (
          <span className="tabular-nums">
            {row.original.subscriptions
              ? formatMoney(
                  Math.round(row.original.mrr_minor / row.original.subscriptions),
                  currency,
                )
              : '—'}
          </span>
        ),
      },
    ],
    [currency],
  );
  const mrr = rows.reduce((total, row) => total + row.mrr_minor, 0);
  const subscriptions = rows.reduce((total, row) => total + row.subscriptions, 0);

  return (
    <section aria-label={`MRR in ${currency}`} className="space-y-4">
      <h2 className="font-display text-lg font-semibold text-fg">{currency}</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="MRR" value={formatMoney(mrr, currency)} />
        <KpiCard label="ARR (MRR × 12)" value={formatMoney(mrr * 12, currency)} />
        <KpiCard label="Paying subscriptions" value={subscriptions} />
        <KpiCard
          label="ARPU"
          value={subscriptions ? formatMoney(Math.round(mrr / subscriptions), currency) : '—'}
        />
      </div>
      <ChartCard title={`MRR by plan (${currency})`}>
        <BarChart
          ariaLabel={`Monthly recurring revenue by plan in ${currency}`}
          data={rows.map((row) => ({ plan: row.plan, mrr: row.mrr_minor }))}
          xKey="plan"
          series={[{ key: 'mrr', label: 'MRR' }]}
          valueFormatter={(minor) => formatMoneyCompact(minor, currency)}
        />
      </ChartCard>
      <DataTable
        caption={`MRR by plan in ${currency}`}
        data={rows}
        columns={columns}
        getRowId={(row) => `${row.currency}-${row.plan}`}
        enableColumnVisibility={false}
      />
    </section>
  );
}

export function MrrReport({ range }: { range: ReportRange }) {
  return (
    <ReportSection
      report="mrr"
      range={range}
      note="Snapshot of today’s paying subscriptions. Comped plans are excluded."
    >
      {(data) => (
        <div className="space-y-8">
          {groupByCurrency(parseMrrRows(data.rows)).map(([currency, rows]) => (
            <MrrCurrency key={currency} currency={currency} rows={rows} />
          ))}
        </div>
      )}
    </ReportSection>
  );
}
