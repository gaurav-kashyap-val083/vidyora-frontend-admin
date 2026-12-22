import { Download } from 'lucide-react';

import { adminToast } from '@/components/ui/adminToast';
import { Button } from '@/components/ui/Button';
import { describeApiError } from '@/features/finance/apiError';
import { downloadBlob } from '@/features/finance/downloadBlob';
import { useExportReport, type ReportKey, type ReportRange } from '@/lib/api/endpoints/reports';

/** Server-side CSV export (audited by the API). Money columns stay in minor units. */
export function ReportExportButton({ report, range }: { report: ReportKey; range: ReportRange }) {
  const exportReport = useExportReport(report);

  const run = () =>
    exportReport.mutate(range, {
      onSuccess: ({ blob, filename }) => downloadBlob(blob, filename),
      onError: (error) =>
        adminToast.error('Couldn’t export this report', describeApiError(error).message),
    });

  return (
    <Button variant="secondary" size="sm" onClick={run} loading={exportReport.isPending}>
      <Download aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
      Export CSV
    </Button>
  );
}
