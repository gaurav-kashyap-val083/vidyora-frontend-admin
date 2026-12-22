import type { ColumnDef } from '@tanstack/react-table';

import { ChartCard } from '@/components/data/ChartCard';
import { DataTable } from '@/components/data/DataTable';
import { DonutChart } from '@/components/data/DonutChart';
import type { ReportRange } from '@/lib/api/endpoints/reports';

import { ReportSection } from './ReportSection';
import { parsePlanDistributionRows, type PlanDistributionRow } from './reportRows';

const columns: ColumnDef<PlanDistributionRow>[] = [
  { id: 'plan', header: 'Plan', cell: ({ row }) => row.original.plan_name },
  { id: 'channels', header: 'Channels', cell: ({ row }) => row.original.channels },
  {
    id: 'share',
    header: 'Share',
    cell: ({ row }) => <span className="tabular-nums">{row.original.share_pct.toFixed(2)}%</span>,
  },
];

export function PlanDistributionReport({ range }: { range: ReportRange }) {
  return (
    <ReportSection
      report="plan-distribution"
      range={range}
      note="Snapshot of channels per plan today."
    >
      {(data) => {
        const rows = parsePlanDistributionRows(data.rows);
        return (
          <div className="space-y-4">
            <ChartCard title="Channels by plan">
              <DonutChart
                ariaLabel="Channels by plan"
                data={rows.map((row) => ({ name: row.plan_name, value: row.channels }))}
                centerLabel="channels"
              />
            </ChartCard>
            <DataTable
              caption="Plan distribution"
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
