import { useMutation, useQuery } from '@tanstack/react-query';

import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { adminPanelApi, type ReportDescriptor } from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

function saveCsv(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function ReportCard({ report }: { report: ReportDescriptor }) {
  const download = useMutation({
    mutationFn: () => adminPanelApi.downloadReport(report.key),
    onSuccess: (csv) => saveCsv(`${report.key}.csv`, csv),
  });
  const error = getErrorMessage(download.error);

  return (
    <div className="space-y-3 rounded-xl border border-line bg-surface p-5 shadow-xs">
      <div>
        <h2 className="text-sm font-semibold text-fg">{report.title}</h2>
        <p className="mt-1 text-sm text-fg-muted">{report.description}</p>
      </div>
      {error ? <Alert variant="error">{error}</Alert> : null}
      <Button variant="secondary" loading={download.isPending} onClick={() => download.mutate()}>
        Download CSV
      </Button>
    </div>
  );
}

export function ReportsPage() {
  const reports = useQuery({
    queryKey: ['admin', 'reports'],
    queryFn: ({ signal }) => adminPanelApi.listReports(signal),
  });
  const error = getErrorMessage(reports.error);

  return (
    <div className="space-y-6">
      <PageHeader
        screen="S-45"
        title="Reports"
        description="Export platform data as CSV. Exports contain personal data; handle with care."
      />
      {error ? <Alert variant="error">{error}</Alert> : null}
      {reports.isPending ? <p className="text-sm text-fg-muted">Loading reports...</p> : null}
      {reports.data?.items.length === 0 ? <Alert>No reports available.</Alert> : null}
      <div className="grid gap-4 md:grid-cols-2">
        {reports.data?.items.map((report) => (
          <ReportCard key={report.key} report={report} />
        ))}
      </div>
    </div>
  );
}
