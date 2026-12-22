import type { ColumnDef } from '@tanstack/react-table';

import { BarChart } from '@/components/data/BarChart';
import { ChartCard } from '@/components/data/ChartCard';
import { DataTable } from '@/components/data/DataTable';
import { KpiCard } from '@/components/data/KpiCard';
import type { ReportRange } from '@/lib/api/endpoints/reports';

import { ReportSection } from './ReportSection';
import { parseChurnRows, type ChurnRow } from './reportRows';

const columns: ColumnDef<ChurnRow>[] = [
  {
    id: 'plan',
    header: 'Plan',
    cell: ({ row }) => <span className="capitalize">{row.original.plan}</span>,
  },
  { id: 'start', header: 'Active at start', cell: ({ row }) => row.original.active_at_start },
  { id: 'churned', header: 'Churned', cell: ({ row }) => row.original.churned },
  {
    id: 'rate',
    header: 'Churn rate',
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.churn_rate_pct.toFixed(2)}%</span>
    ),
  },
];

export function ChurnReport({ range }: { range: ReportRange }) {
  return (
    <ReportSection report="churn" range={range}>
      {(data) => {
        const rows = parseChurnRows(data.rows);
        const base = rows.reduce((total, row) => total + row.active_at_start, 0);
        const lost = rows.reduce((total, row) => total + row.churned, 0);
        return (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <KpiCard label="Active at start" value={base} />
              <KpiCard label="Churned" value={lost} />
              <KpiCard
                label="Churn rate"
                value={`${(base ? (lost * 100) / base : 0).toFixed(2)}%`}
              />
            </div>
            <ChartCard title="Churn rate by plan">
              <BarChart
                ariaLabel="Churn rate by plan, percent"
                data={rows.map((row) => ({ plan: row.plan, rate: row.churn_rate_pct }))}
                xKey="plan"
                series={[{ key: 'rate', label: 'Churn rate' }]}
                valueFormatter={(value) => `${value}%`}
              />
            </ChartCard>
            <DataTable
              caption="Churn by plan"
              data={rows}
              columns={columns}
              getRowId={(row) => row.plan}
              enableColumnVisibility={false}
            />
          </div>
        );
      }}
    </ReportSection>
  );
}
