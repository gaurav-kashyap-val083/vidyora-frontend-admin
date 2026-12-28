import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { SelectField } from '@/components/layout/FormFields';
import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminToast } from '@/components/ui/adminToast';
import { adminPlansApi, type AdminPlan } from '@/lib/api/endpoints/adminPlans';
import { formatCurrencyMinor, getErrorMessage } from '@/lib/utils/format';

function majorToMinor(value: string): number | null {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100);
}

export function PlanPriceEditor({ plan }: { plan: AdminPlan }) {
  const queryClient = useQueryClient();
  const [interval, setInterval] = useState<'month' | 'year'>('month');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [amount, setAmount] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const amountMinor = majorToMinor(amount);
  const current = plan.prices.find(
    (price) => price.interval === interval && price.currency === currency && !price.valid_to,
  );

  const save = useMutation({
    mutationFn: () => {
      if (amountMinor === null) throw new Error('Enter a valid price.');
      return adminPlansApi.addPrice(plan.id, {
        interval,
        currency,
        amount_minor: amountMinor,
      });
    },
    onSuccess: () => {
      setConfirmOpen(false);
      setAmount('');
      adminToast.success('Price version added');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'plans'] });
    },
    onError: (error) => {
      adminToast.error('Could not add price', getErrorMessage(error) ?? undefined);
    },
  });

  return (
    <div className="space-y-3 border-t border-line pt-4">
      <h3 className="text-sm font-semibold text-fg">Prices</h3>
      <p className="text-xs text-fg-muted">
        A new price creates a version. Existing subscribers keep the current price until renewal.
      </p>
      {save.error ? <Alert variant="error">{getErrorMessage(save.error)}</Alert> : null}
      <div className="grid gap-3 sm:grid-cols-3">
        <SelectField
          label="Interval"
          value={interval}
          onChange={(event) => setInterval(event.target.value as 'month' | 'year')}
        >
          <option value="month">Monthly</option>
          <option value="year">Yearly</option>
        </SelectField>
        <SelectField
          label="Currency"
          value={currency}
          onChange={(event) => setCurrency(event.target.value as 'INR' | 'USD')}
        >
          <option value="INR">INR</option>
          <option value="USD">USD</option>
        </SelectField>
        <Input
          label="Amount"
          type="number"
          min={0}
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
      </div>
      <p className="text-xs text-fg-muted">
        Current:{' '}
        {current ? formatCurrencyMinor(current.amount_minor, current.currency) : 'No price yet'}
      </p>
      <Button
        type="button"
        variant="secondary"
        disabled={amountMinor === null}
        onClick={() => setConfirmOpen(true)}
      >
        Add price version
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        title="Add price version"
        description={`Set ${interval} ${currency} to ${
          amountMinor === null ? '—' : formatCurrencyMinor(amountMinor, currency)
        }. Existing subscribers keep the current price until renewal.`}
        confirmLabel="Add price"
        pending={save.isPending}
        error={getErrorMessage(save.error)}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => save.mutate()}
      />
    </div>
  );
}
