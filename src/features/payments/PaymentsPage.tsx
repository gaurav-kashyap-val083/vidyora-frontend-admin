import { CreditCard, Search } from 'lucide-react';
import { useState } from 'react';

import { PageHeader } from '@/components/layout/PageHeader';
import { PaginationBar } from '@/components/layout/PaginationBar';
import { StatCard } from '@/components/layout/StatCard';
import { TableToolbar } from '@/components/layout/TableToolbar';
import { UnderlineTabs } from '@/components/layout/UnderlineTabs';
import { Alert } from '@/components/ui/Alert';
import {
  Table,
  TableBody,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';

type PaymentsTab = 'orders' | 'refunds' | 'invoices' | 'subscriptions' | 'payouts';

const SELECT_CLASS =
  'h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function PaymentsPage({ initialTab = 'orders' }: { initialTab?: PaymentsTab }) {
  const [tab, setTab] = useState<PaymentsTab>(initialTab);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [gateway, setGateway] = useState('all');
  const [currency, setCurrency] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [dense, setDense] = useState(false);

  const emptyMeta = { page: 1, page_size: 20, total: 0, total_pages: 1 };

  const tabTitles: Record<PaymentsTab, { title: string; subtitle: string; cols: string[] }> = {
    orders: {
      title: 'No orders yet',
      subtitle: 'Orders appear here as soon as someone buys.',
      cols: ['Order', 'Customer', 'Amount', 'Gateway', 'Status', 'Created'],
    },
    refunds: {
      title: 'No refunds yet',
      subtitle: 'Refund activity will appear once payment processing is enabled.',
      cols: ['Refund', 'Order', 'Amount', 'Reason', 'Status', 'Created'],
    },
    invoices: {
      title: 'No invoices yet',
      subtitle: 'Invoices appear automatically when paid orders complete.',
      cols: ['Invoice', 'Customer', 'Amount', 'Currency', 'Status', 'Issued'],
    },
    subscriptions: {
      title: 'No paid subscriptions yet',
      subtitle: 'Creator paid subscriptions will appear when checkout is enabled.',
      cols: ['Channel', 'Plan', 'Gateway', 'Period end', 'Status'],
    },
    payouts: {
      title: 'No payouts yet',
      subtitle: 'Creator payouts appear when marketplace settlements are enabled.',
      cols: ['Payout', 'Creator', 'Amount', 'Gateway', 'Status', 'Created'],
    },
  };

  const activeConfig = tabTitles[tab];

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb="Payments & refunds"
        title="Payments & refunds"
        description="Monitor money movement, handle refunds and keep subscriptions healthy."
      />

      <Alert variant="info">
        Payment gateways, checkout orders, refunds, and payouts are deferred in Phase 2. Showing
        shell layout until payment endpoints are enabled.
      </Alert>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Gross (30d)" value="—" hint="Per currency, never combined" />
        <StatCard label="Refunds (30d)" value="—" />
        <StatCard label="Failed payments (30d)" value={0} />
        <StatCard label="Past due subscriptions" value={0} />
      </div>

      <UnderlineTabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'orders', label: 'Orders' },
          { id: 'refunds', label: 'Refunds' },
          { id: 'invoices', label: 'Invoices' },
          { id: 'subscriptions', label: 'Subscriptions' },
          { id: 'payouts', label: 'Payouts' },
        ]}
      />

      <TableToolbar dense={dense} onToggleDense={() => setDense((prev) => !prev)}>
        <div className="min-w-[200px] flex-1">
          <label htmlFor="payments-search" className="sr-only">
            Order number or email
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            />
            <input
              id="payments-search"
              type="search"
              placeholder="Order number or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-fg placeholder:text-fg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="pay-status" className="block text-[11px] font-medium text-fg-muted">
            Status
          </label>
          <select
            id="pay-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">All statuses</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="pay-gateway" className="block text-[11px] font-medium text-fg-muted">
            Gateway
          </label>
          <select
            id="pay-gateway"
            value={gateway}
            onChange={(event) => setGateway(event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">All gateways</option>
            <option value="razorpay">Razorpay</option>
            <option value="stripe">Stripe</option>
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="pay-currency" className="block text-[11px] font-medium text-fg-muted">
            Currency
          </label>
          <select
            id="pay-currency"
            value={currency}
            onChange={(event) => setCurrency(event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">All currencies</option>
            <option value="INR">INR</option>
            <option value="USD">USD</option>
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="pay-from" className="block text-[11px] font-medium text-fg-muted">
            From
          </label>
          <input
            id="pay-from"
            type="date"
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
            className={SELECT_CLASS}
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="pay-to" className="block text-[11px] font-medium text-fg-muted">
            To
          </label>
          <input
            id="pay-to"
            type="date"
            value={toDate}
            onChange={(event) => setToDate(event.target.value)}
            className={SELECT_CLASS}
          />
        </div>
      </TableToolbar>

      <Table dense={dense}>
        <TableHeader>
          <TableRow>
            {activeConfig.cols.map((col) => (
              <TableHead key={col}>{col}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableEmpty
            colSpan={activeConfig.cols.length}
            icon={<CreditCard className="h-6 w-6" />}
            title={activeConfig.title}
            description={activeConfig.subtitle}
          />
        </TableBody>
      </Table>

      <PaginationBar meta={emptyMeta} onPageChange={() => undefined} alwaysShow />
    </div>
  );
}
