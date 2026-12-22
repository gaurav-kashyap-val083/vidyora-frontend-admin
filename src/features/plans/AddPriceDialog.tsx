import { zodResolver } from '@/lib/forms/zodResolver';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { Alert } from '@/components/ui/Alert';
import { adminToast } from '@/components/ui/adminToast';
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
import { Select } from '@/components/ui/Select';
import { describeApiError } from '@/features/finance/apiError';
import { formatDate } from '@/features/finance/formatDate';
import { useAddPlanPrice, type AdminPlan } from '@/lib/api/endpoints/plans';
import {
  formatMoney,
  parseMajorToMinor,
  SUPPORTED_CURRENCIES,
  type SupportedCurrency,
} from '@/lib/utils/money';

import { currentPrices, type PriceInterval } from './planPrices';

const schema = z
  .object({
    interval: z.enum(['month', 'year']),
    currency: z.enum(SUPPORTED_CURRENCIES),
    amount: z.string().trim().min(1, 'Enter the price.'),
    razorpay: z.string().trim().max(100, 'Up to 100 characters.'),
    stripe: z.string().trim().max(100, 'Up to 100 characters.'),
  })
  .superRefine((values, ctx) => {
    if (values.amount && parseMajorToMinor(values.amount, values.currency) === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['amount'],
        message: `Enter an amount in ${values.currency}, like 499 or 499.00.`,
      });
    }
  });

type Values = z.infer<typeof schema>;

const INTERVAL_OPTIONS = [
  { value: 'month', label: 'Monthly' },
  { value: 'year', label: 'Yearly' },
];
const CURRENCY_OPTIONS = SUPPORTED_CURRENCIES.map((value) => ({ value, label: value }));

/** Prices are versioned: this never edits a row, it closes the current one and starts a new one. */
export function AddPriceDialog({
  plan,
  open,
  onOpenChange,
}: {
  plan: AdminPlan;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const addPrice = useAddPlanPrice(plan.id);
  const [serverError, setServerError] = useState<string>();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { interval: 'month', currency: 'INR', amount: '', razorpay: '', stripe: '' },
  });
  const interval = useWatch({ control, name: 'interval' });
  const currency = useWatch({ control, name: 'currency' });
  const amount = useWatch({ control, name: 'amount' });

  const current = currentPrices(plan, interval as PriceInterval).find(
    (price) => price.currency === currency,
  );
  const nextMinor = parseMajorToMinor(amount ?? '', currency);

  const close = (next: boolean) => {
    if (!next) {
      reset();
      setServerError(undefined);
    }
    onOpenChange(next);
  };

  const submit = (values: Values) => {
    setServerError(undefined);
    const minor = parseMajorToMinor(values.amount, values.currency);
    if (minor === null) return;
    const gateway_price_ids: Record<string, string> = {};
    if (values.razorpay) gateway_price_ids.razorpay = values.razorpay;
    if (values.stripe) gateway_price_ids.stripe = values.stripe;
    addPrice.mutate(
      {
        interval: values.interval,
        currency: values.currency,
        amount_minor: minor,
        gateway_price_ids,
      },
      {
        onSuccess: () => {
          adminToast.success('New price version added', `${plan.name} now uses the new price.`);
          close(false);
        },
        onError: (error) => setServerError(describeApiError(error).message),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent size="md">
        <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>Add a price version</DialogTitle>
            <DialogDescription>
              Prices are never edited in place. A new version closes the current one for this
              interval and currency.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 sm:grid-cols-2">
            <Controller
              control={control}
              name="interval"
              render={({ field }) => (
                <Select
                  label="Billing interval"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={INTERVAL_OPTIONS}
                />
              )}
            />
            <Controller
              control={control}
              name="currency"
              render={({ field }) => (
                <Select
                  label="Currency"
                  value={field.value}
                  onValueChange={(value) => field.onChange(value as SupportedCurrency)}
                  options={CURRENCY_OPTIONS}
                />
              )}
            />
          </div>
          <Input
            label={`Price (${currency})`}
            inputMode="decimal"
            autoComplete="off"
            error={errors.amount?.message}
            {...register('amount')}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Razorpay price ID"
              className="font-mono"
              hint="Optional"
              error={errors.razorpay?.message}
              {...register('razorpay')}
            />
            <Input
              label="Stripe price ID"
              className="font-mono"
              hint="Optional"
              error={errors.stripe?.message}
              {...register('stripe')}
            />
          </div>

          <Alert variant="info" title="What happens when you save">
            {current ? (
              <>
                The current {formatMoney(current.amount_minor, current.currency)} price (live since{' '}
                {formatDate(current.valid_from)}) is closed today
                {nextMinor !== null ? (
                  <> and replaced by {formatMoney(nextMinor, currency)}</>
                ) : null}
                .{' '}
              </>
            ) : (
              <>There is no current price for this interval and currency yet. </>
            )}
            Existing subscribers keep their old price until their next renewal.
          </Alert>

          {serverError ? <Alert variant="error">{serverError}</Alert> : null}

          <DialogFooter>
            <Button variant="secondary" onClick={() => close(false)} disabled={addPrice.isPending}>
              Cancel
            </Button>
            <Button type="submit" loading={addPrice.isPending}>
              Add price version
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
