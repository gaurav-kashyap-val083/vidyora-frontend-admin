import { Plus } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import { formatDate } from '@/features/finance/formatDate';
import type { AdminPlan } from '@/lib/api/endpoints/plans';
import { formatMoney } from '@/lib/utils/money';

import { AddPriceDialog } from './AddPriceDialog';
import { isCurrentPrice, priceHistory } from './planPrices';

export function PlanPricesPanel({ plan }: { plan: AdminPlan }) {
  const [adding, setAdding] = useState(false);
  const history = priceHistory(plan);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-fg-muted">
          Every price change is a new version. Old versions stay here for the record.
        </p>
        <Button size="sm" onClick={() => setAdding(true)}>
          <Plus aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          Add price version
        </Button>
      </div>

      {history.length === 0 ? (
        <div className="rounded-xl border border-line">
          <EmptyState
            headingLevel="h3"
            title="No prices yet"
            description="Add the first monthly or yearly price so creators can subscribe."
            action={{ label: 'Add price version', onClick: () => setAdding(true) }}
            className="py-10"
          />
        </div>
      ) : (
        <Table aria-label={`${plan.name} price history`}>
          <TableHeader>
            <TableRow>
              <TableHead>Price</TableHead>
              <TableHead>Interval</TableHead>
              <TableHead>Valid from</TableHead>
              <TableHead>Valid to</TableHead>
              <TableHead>State</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {history.map((price) => (
              <TableRow key={price.id}>
                <TableCell className="tabular-nums">
                  {price.amount_minor === 0
                    ? `Free (${price.currency})`
                    : formatMoney(price.amount_minor, price.currency)}
                </TableCell>
                <TableCell>{price.interval === 'month' ? 'Monthly' : 'Yearly'}</TableCell>
                <TableCell>{formatDate(price.valid_from)}</TableCell>
                <TableCell>{price.valid_to ? formatDate(price.valid_to) : '—'}</TableCell>
                <TableCell>
                  {isCurrentPrice(price) ? (
                    <Badge variant="success">Current</Badge>
                  ) : (
                    <Badge variant="neutral">{price.valid_to ? 'Superseded' : 'Scheduled'}</Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <AddPriceDialog plan={plan} open={adding} onOpenChange={setAdding} />
    </div>
  );
}
