import { Plus, Search, TicketPercent } from 'lucide-react';
import { useState } from 'react';

import { SelectField } from '@/components/layout/FormFields';
import { PageHeader } from '@/components/layout/PageHeader';
import { PaginationBar } from '@/components/layout/PaginationBar';
import { TableToolbar } from '@/components/layout/TableToolbar';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import {
  Table,
  TableBody,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import { adminToast } from '@/components/ui/adminToast';

const SELECT_CLASS =
  'h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

const PLAN_CHOICES = ['Free', 'Creator', 'Pro', 'Institute'];

export function CouponsPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [dense, setDense] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [discountValue, setDiscountValue] = useState('');
  const [appliesTo, setAppliesTo] = useState('creator_plans');
  const [limitedPlans, setLimitedPlans] = useState<string[]>([]);
  const [duration, setDuration] = useState('once');
  const [maxRedemptions, setMaxRedemptions] = useState('');
  const [perUserLimit, setPerUserLimit] = useState('1');
  const [validFrom, setValidFrom] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [firstPurchaseOnly, setFirstPurchaseOnly] = useState(false);

  const togglePlan = (plan: string) => {
    setLimitedPlans((prev) =>
      prev.includes(plan) ? prev.filter((item) => item !== plan) : [...prev, plan],
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb="Coupons"
        title="Coupons"
        description="Create and track discount codes."
        aside={
          <Button onClick={() => setModalOpen(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>New coupon</span>
          </Button>
        }
      />

      <Alert variant="info">
        Coupon management APIs are deferred alongside Phase 2 billing. Creating coupons is currently
        preview-only and will not persist to the backend.
      </Alert>

      <TableToolbar dense={dense} onToggleDense={() => setDense((prev) => !prev)}>
        <div className="min-w-[200px] max-w-xs flex-1">
          <label htmlFor="coupons-search" className="sr-only">
            Search by code
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            />
            <input
              id="coupons-search"
              type="search"
              placeholder="Search by code"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-fg placeholder:text-fg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="coupon-status" className="block text-[11px] font-medium text-fg-muted">
            Status
          </label>
          <select
            id="coupon-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">All coupons</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </TableToolbar>

      <Table dense={dense}>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Discount</TableHead>
            <TableHead>Applies to</TableHead>
            <TableHead>Used</TableHead>
            <TableHead>Valid until</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableEmpty
            colSpan={6}
            icon={<TicketPercent className="h-6 w-6" />}
            title="No coupons yet"
            description="Create a discount code to run a launch offer or a partner deal."
            action={<Button onClick={() => setModalOpen(true)}>New coupon</Button>}
          />
        </TableBody>
      </Table>

      <PaginationBar
        meta={{ page: 1, page_size: 20, total: 0, total_pages: 1 }}
        onPageChange={() => undefined}
        alwaysShow
      />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>New coupon</DialogTitle>
            <DialogDescription>
              The code, discount and scope can&apos;t be changed after creation. Limits and the end
              date can.
            </DialogDescription>
          </DialogHeader>

          <form
            className="mt-4 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              adminToast.info(
                'Coupon backend endpoint not available',
                'Coupon persistence is deferred until checkout billing is enabled.',
              );
              setModalOpen(false);
            }}
          >
            <Input
              label="Code"
              hint="4–20 characters, A–Z and 0–9."
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              maxLength={20}
            />

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-fg">Discount type</p>
              <div className="flex flex-wrap gap-4 text-sm text-fg">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="discountType"
                    checked={discountType === 'percent'}
                    onChange={() => setDiscountType('percent')}
                  />
                  <span>Percent off</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="discountType"
                    checked={discountType === 'fixed'}
                    onChange={() => setDiscountType('fixed')}
                  />
                  <span>Fixed amount off</span>
                </label>
              </div>
            </div>

            <Input
              label={discountType === 'percent' ? 'Percent off' : 'Amount off'}
              type="number"
              value={discountValue}
              onChange={(event) => setDiscountValue(event.target.value)}
            />

            <SelectField
              label="Applies to"
              value={appliesTo}
              onChange={(event) => setAppliesTo(event.target.value)}
            >
              <option value="creator_plans">Creator plans</option>
              <option value="courses">Paid courses</option>
            </SelectField>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-fg">Limit to these plans</p>
              <p className="text-xs text-fg-muted">Leave all unticked to apply to every plan.</p>
              <div className="grid grid-cols-2 gap-2 pt-1 text-sm text-fg">
                {PLAN_CHOICES.map((plan) => (
                  <label key={plan} className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-line"
                      checked={limitedPlans.includes(plan)}
                      onChange={() => togglePlan(plan)}
                    />
                    <span>{plan}</span>
                  </label>
                ))}
              </div>
            </div>

            <SelectField
              label="Subscription duration"
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
            >
              <option value="once">Once (first payment)</option>
              <option value="forever">Forever</option>
            </SelectField>

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Max redemptions"
                hint="Leave empty for no cap."
                type="number"
                value={maxRedemptions}
                onChange={(event) => setMaxRedemptions(event.target.value)}
              />
              <Input
                label="Per-user limit"
                type="number"
                value={perUserLimit}
                onChange={(event) => setPerUserLimit(event.target.value)}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Valid from"
                hint="Empty means now."
                type="datetime-local"
                value={validFrom}
                onChange={(event) => setValidFrom(event.target.value)}
              />
              <Input
                label="Valid until"
                hint="Empty means no end date."
                type="datetime-local"
                value={validUntil}
                onChange={(event) => setValidUntil(event.target.value)}
              />
            </div>

            <label className="flex items-start gap-2.5 text-sm text-fg">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-line"
                checked={firstPurchaseOnly}
                onChange={(event) => setFirstPurchaseOnly(event.target.checked)}
              />
              <span>
                <span className="block font-medium">First purchase only</span>
                <span className="block text-xs text-fg-muted">
                  Only buyers who haven&apos;t paid before can use it.
                </span>
              </span>
            </label>

            <DialogFooter>
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create coupon</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
