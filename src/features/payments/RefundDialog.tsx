import { zodResolver } from '@/lib/forms/zodResolver';
import { useMemo, useState } from 'react';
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
import { RadioGroup } from '@/components/ui/RadioGroup';
import { Textarea } from '@/components/ui/Textarea';
import { describeApiError } from '@/features/finance/apiError';
import { useRefundOrder, type AdminOrderDetail } from '@/lib/api/endpoints/payments';
import { formatMoney, parseMajorToMinor } from '@/lib/utils/money';

import { refundedSoFar } from './refundMath';

const REASON_MAX = 255;

type Values = { mode: 'full' | 'partial'; amount: string; reason: string };

export function RefundDialog({
  order,
  open,
  onOpenChange,
}: {
  order: AdminOrderDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const refund = useRefundOrder(order.id);
  const [serverError, setServerError] = useState<string>();
  const remaining = order.total_minor - refundedSoFar(order);

  const schema = useMemo(
    () =>
      z
        .object({
          mode: z.enum(['full', 'partial']),
          amount: z.string(),
          reason: z
            .string()
            .trim()
            .min(1, 'Add a reason. It is saved to the audit log.')
            .max(REASON_MAX, `Keep the reason under ${REASON_MAX} characters.`),
        })
        .superRefine((values, ctx) => {
          if (values.mode !== 'partial') return;
          const minor = parseMajorToMinor(values.amount, order.currency);
          if (minor === null || minor <= 0) {
            ctx.addIssue({
              code: 'custom',
              path: ['amount'],
              message: `Enter an amount in ${order.currency}, like 250 or 250.50.`,
            });
          } else if (minor > remaining) {
            ctx.addIssue({
              code: 'custom',
              path: ['amount'],
              message: `You can refund at most ${formatMoney(remaining, order.currency)}.`,
            });
          }
        }),
    [order.currency, remaining],
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { mode: 'full', amount: '', reason: '' },
  });
  const mode = useWatch({ control, name: 'mode' });
  const amountText = useWatch({ control, name: 'amount' });

  const close = (next: boolean) => {
    if (!next) {
      reset();
      setServerError(undefined);
    }
    onOpenChange(next);
  };

  const submit = (values: Values) => {
    setServerError(undefined);
    const partial =
      values.mode === 'partial' ? parseMajorToMinor(values.amount, order.currency) : null;
    refund.mutate(
      { reason: values.reason.trim(), amount_minor: partial },
      {
        onSuccess: (result) => {
          adminToast.success(
            `Refunded ${formatMoney(result.refund.amount_minor, order.currency)}`,
            'Recorded in the audit log.',
          );
          close(false);
        },
        onError: (error) => setServerError(describeApiError(error).message),
      },
    );
  };

  const previewMinor =
    mode === 'full' ? remaining : parseMajorToMinor(amountText ?? '', order.currency);

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent size="md">
        <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>Refund order {order.number}</DialogTitle>
            <DialogDescription>
              Money goes back to the buyer through {order.gateway}. This can’t be undone.
            </DialogDescription>
          </DialogHeader>

          <Controller
            control={control}
            name="mode"
            render={({ field }) => (
              <RadioGroup
                legend="Refund amount"
                value={field.value}
                onValueChange={(value) => field.onChange(value)}
                options={[
                  {
                    value: 'full',
                    label: `Full refund (${formatMoney(remaining, order.currency)})`,
                    description: 'Refunds everything not yet refunded.',
                  },
                  { value: 'partial', label: 'Partial refund' },
                ]}
              />
            )}
          />

          {mode === 'partial' ? (
            <Input
              label={`Amount (${order.currency})`}
              inputMode="decimal"
              autoComplete="off"
              hint={`Up to ${formatMoney(remaining, order.currency)}`}
              error={errors.amount?.message}
              {...register('amount')}
            />
          ) : null}

          <Textarea
            label="Reason (saved to the audit log)"
            maxLength={REASON_MAX}
            error={errors.reason?.message}
            {...register('reason')}
          />

          {previewMinor !== null && previewMinor > 0 ? (
            <Alert variant="warning">
              {formatMoney(previewMinor, order.currency)} will be refunded to {order.buyer_email}.
            </Alert>
          ) : null}
          {serverError ? <Alert variant="error">{serverError}</Alert> : null}

          <DialogFooter>
            <Button variant="secondary" onClick={() => close(false)} disabled={refund.isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={refund.isPending}>
              Refund
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
