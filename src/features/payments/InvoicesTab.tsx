import type { ColumnDef } from '@tanstack/react-table';
import { Download } from 'lucide-react';
import { useMemo, useState } from 'react';

import { DataTable } from '@/components/data/DataTable';
import { FilterBar } from '@/components/data/FilterBar';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { adminToast } from '@/components/ui/adminToast';
import { describeApiError } from '@/features/finance/apiError';
import { formatDateTime } from '@/features/finance/formatDate';
import {
  useAdminInvoices,
  useInvoiceDownload,
  type AdminInvoice,
  type InvoiceFilters,
} from '@/lib/api/endpoints/payments';
import { formatMoney } from '@/lib/utils/money';

const PAGE_SIZE = 25;
const ALL = 'all';
const CURRENCY_OPTIONS = [
  { value: ALL, label: 'All currencies' },
  { value: 'INR', label: 'INR' },
  { value: 'USD', label: 'USD' },
];

interface Draft {
  q: string;
  currency: string;
  from: string;
  to: string;
}
const EMPTY: Draft = { q: '', currency: ALL, from: '', to: '' };

function toFilters(draft: Draft, page: number): InvoiceFilters {
  return {
    q: draft.q || undefined,
    currency: draft.currency === ALL ? undefined : draft.currency,
    from: draft.from || undefined,
    to: draft.to || undefined,
    page,
    page_size: PAGE_SIZE,
  };
}

/** Only ever open web links: the presigned URL comes from the API, but never trust a scheme blindly. */
function isWebUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/** Invoice register (GET /admin/invoices) with presigned PDF download. */
export function InvoicesTab() {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [page, setPage] = useState(1);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const invoices = useAdminInvoices(toFilters(draft, page));
  const download = useInvoiceDownload();

  const update = (patch: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setPage(1);
  };
  const activeCount = [
    draft.q !== '',
    draft.currency !== ALL,
    draft.from !== '',
    draft.to !== '',
  ].filter(Boolean).length;

  const openPdf = (invoice: AdminInvoice) => {
    setDownloadingId(invoice.id);
    download.mutate(invoice.id, {
      onSuccess: (result) => {
        if (!isWebUrl(result.url)) {
          adminToast.error('Couldn’t open the invoice', 'The download link was not valid.');
          return;
        }
        window.open(result.url, '_blank', 'noopener,noreferrer');
      },
      onError: (error) =>
        adminToast.error('Couldn’t open the invoice', describeApiError(error).message),
      onSettled: () => setDownloadingId(null),
    });
  };

  const columns = useMemo<ColumnDef<AdminInvoice>[]>(
    () => [
      {
        id: 'number',
        header: 'Invoice',
        cell: ({ row }) => <span className="font-mono text-[13px]">{row.original.number}</span>,
      },
      {
        id: 'order',
        header: 'Order',
        cell: ({ row }) => (
          <span className="font-mono text-[13px]">{row.original.order_number}</span>
        ),
      },
      { id: 'buyer', header: 'Customer', cell: ({ row }) => row.original.buyer_email },
      {
        id: 'total',
        header: 'Total',
        cell: ({ row }) => (
          <span className="tabular-nums">
            {formatMoney(row.original.total_minor, row.original.currency)}
          </span>
        ),
      },
      {
        id: 'issued',
        header: 'Issued',
        cell: ({ row }) => formatDateTime(row.original.issued_at),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        enableHiding: false,
        cell: ({ row }) =>
          row.original.pdf_ready ? (
            <Button
              size="sm"
              variant="secondary"
              loading={downloadingId === row.original.id}
              aria-label={`Download invoice ${row.original.number}`}
              onClick={(event) => {
                event.stopPropagation();
                openPdf(row.original);
              }}
            >
              <Download aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              Download
            </Button>
          ) : (
            <span className="text-xs text-fg-muted">PDF not ready</span>
          ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- openPdf only uses stable mutation helpers
    [downloadingId],
  );

  const failure = invoices.isError ? describeApiError(invoices.error) : null;

  return (
    <DataTable
      caption="Invoices"
      data={invoices.data?.items ?? []}
      columns={columns}
      getRowId={(invoice) => invoice.id}
      isLoading={invoices.isLoading}
      error={
        failure
          ? {
              title: 'Couldn’t load invoices',
              description: failure.message,
              onRetry: () => void invoices.refetch(),
              requestId: failure.requestId,
            }
          : null
      }
      pagination={{
        page,
        pageSize: PAGE_SIZE,
        total: invoices.data?.total ?? 0,
        onPageChange: setPage,
      }}
      enableColumnVisibility={false}
      emptyState={
        <EmptyState
          headingLevel="h3"
          title={activeCount > 0 ? 'No invoices match these filters' : 'No invoices yet'}
          description={
            activeCount > 0
              ? 'Try a broader search or clear the filters.'
              : 'Invoices are issued automatically when an order is paid.'
          }
          action={
            activeCount > 0 ? { label: 'Clear filters', onClick: () => update(EMPTY) } : undefined
          }
        />
      }
      toolbar={
        <FilterBar label="Filter invoices" activeCount={activeCount} onReset={() => update(EMPTY)}>
          <SearchInput
            label="Search invoices"
            placeholder="Invoice, order or email"
            onSearch={(q) => update({ q })}
          />
          <Select
            label="Currency"
            value={draft.currency}
            onValueChange={(currency) => update({ currency })}
            options={CURRENCY_OPTIONS}
            className="w-40"
          />
          <Input
            label="From"
            type="date"
            value={draft.from}
            max={draft.to || undefined}
            onChange={(event) => update({ from: event.target.value })}
          />
          <Input
            label="To"
            type="date"
            value={draft.to}
            min={draft.from || undefined}
            onChange={(event) => update({ to: event.target.value })}
          />
        </FilterBar>
      }
    />
  );
}
