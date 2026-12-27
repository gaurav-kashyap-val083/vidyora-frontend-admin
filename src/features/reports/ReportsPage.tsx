import { useMutation, useQuery } from '@tanstack/react-query';
import { Calendar, Download } from 'lucide-react';
import { useState } from 'react';

import { PageHeader } from '@/components/layout/PageHeader';
import { UnderlineTabs } from '@/components/layout/UnderlineTabs';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { adminPanelApi, type ReportDescriptor } from '@/lib/api/endpoints/adminPanel';
import { formatDateTime, getErrorMessage } from '@/lib/utils/format';

type ReportTab = 'revenue' | 'mrr' | 'churn' | 'plan_distribution' | 'top_creators' | 'payouts';
type RangeOption = '30d' | '7d' | '90d';

function saveCsv(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function ReportExportRow({ report }: { report: ReportDescriptor }) {
  const download = useMutation({
    mutationFn: () => adminPanelApi.downloadReport(report.key),
    onSuccess: (csv) => saveCsv(`${report.key}.csv`, csv),
  });
  const error = getErrorMessage(download.error);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 shadow-xs">
      <div>
        <h3 className="text-sm font-semibold text-fg">{report.title}</h3>
        <p className="mt-0.5 text-xs text-fg-muted">{report.description}</p>
        {error ? (
          <Alert variant="error" className="mt-2">
            {error}
          </Alert>
        ) : null}
      </div>
      <Button
        variant="secondary"
        size="sm"
        loading={download.isPending}
        onClick={() => download.mutate()}
      >
        <Download aria-hidden="true" className="h-3.5 w-3.5" />
        <span>Download CSV</span>
      </Button>
    </div>
  );
}

export function ReportsPage() {
  const [tab, setTab] = useState<ReportTab>('revenue');
  const [range, setRange] = useState<RangeOption>('30d');

  const reports = useQuery({
    queryKey: ['admin', 'reports'],
    queryFn: ({ signal }) => adminPanelApi.listReports(signal),
  });

  const primaryReport = reports.data?.items[0];
  const quickExport = useMutation({
    mutationFn: (key: string) => adminPanelApi.downloadReport(key),
    onSuccess: (csv, key) => saveCsv(`${key}.csv`, csv),
  });

  const error = getErrorMessage(reports.error ?? quickExport.error);

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb="Reports"
        title="Reports"
        description="Revenue and subscription reports. Totals are always per currency."
        aside={
          <div className="relative inline-flex items-center">
            <Calendar
              aria-hidden="true"
              className="pointer-events-none absolute left-3 h-4 w-4 text-fg-muted"
            />
            <select
              aria-label="Report period"
              value={range}
              onChange={(event) => setRange(event.target.value as RangeOption)}
              className="h-9 rounded-lg border border-line bg-surface pl-9 pr-3 text-sm font-medium text-fg shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="30d">Last 30 days</option>
              <option value="7d">Last 7 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        }
      />

      <UnderlineTabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'revenue', label: 'Revenue' },
          { id: 'mrr', label: 'MRR' },
          { id: 'churn', label: 'Churn' },
          { id: 'plan_distribution', label: 'Plan distribution' },
          { id: 'top_creators', label: 'Top creators' },
          { id: 'payouts', label: 'Payouts' },
        ]}
      />

      {error ? <Alert variant="error">{error}</Alert> : null}

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-fg-muted">
        <p>
          Updated{' '}
          {reports.dataUpdatedAt
            ? formatDateTime(new Date(reports.dataUpdatedAt).toISOString())
            : '—'}
        </p>
        {primaryReport ? (
          <Button
            variant="secondary"
            size="sm"
            loading={quickExport.isPending}
            onClick={() => quickExport.mutate(primaryReport.key)}
          >
            <Download aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </Button>
        ) : null}
      </div>

      <section className="rounded-xl border border-line bg-surface px-6 py-12 text-center shadow-xs">
        <p className="text-sm font-semibold text-fg">No data for this period</p>
        <p className="mt-1 text-xs text-fg-muted">Try a wider date range.</p>
      </section>

      {reports.isPending ? (
        <p className="text-sm text-fg-muted">Loading available exports...</p>
      ) : null}

      {reports.data?.items.length ? (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            Available CSV exports
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {reports.data.items.map((report) => (
              <ReportExportRow key={report.key} report={report} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
