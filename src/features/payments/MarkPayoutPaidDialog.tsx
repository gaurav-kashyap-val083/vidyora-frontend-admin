import { zodResolver } from '@/lib/forms/zodResolver';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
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
import { describeApiError } from '@/features/finance/apiError';
import { useMarkPayoutPaid, type AdminPayout } from '@/lib/api/endpoints/payments';
import { formatMoney } from '@/lib/utils/money';

const schema = z.object({
  reference: z
    .string()
    .trim()
    .min(3, 'Enter the bank or gateway reference (at least 3 characters).')
    .max(100, 'Keep the reference under 100 characters.'),
});
type Values = z.infer<typeof schema>;

export function MarkPayoutPaidDialog({
  payout,
  onClose,
}: {
  payout: AdminPayout | null;
  onClose: () => void;
}) {
  const markPaid = useMarkPayoutPaid();
  const [serverError, setServerError] = useState<string>();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { reference: '' } });

  const close = () => {
    reset();
    setServerError(undefined);
    onClose();
  };

  const submit = (values: Values) => {
    if (!payout) return;
    setServerError(undefined);
    markPaid.mutate(
      { payoutId: payout.id, reference: values.reference.trim() },
      {
        onSuccess: () => {
          adminToast.success('Payout marked as paid', 'Recorded in the audit log.');
          close();
        },
        onError: (error) => setServerError(describeApiError(error).message),
      },
    );
  };

  return (
    <Dialog open={Boolean(payout)} onOpenChange={(open) => (!open ? close() : undefined)}>
      <DialogContent size="sm">
        {payout ? (
          <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
            <DialogHeader>
              <DialogTitle>Mark payout as paid</DialogTitle>
              <DialogDescription>
                {formatMoney(payout.amount_minor, payout.currency)} to {payout.channel_name} (@
                {payout.channel_handle}). Only confirm after the transfer has gone out.
              </DialogDescription>
            </DialogHeader>
            <Input
              label="Payment reference"
              className="font-mono"
              autoComplete="off"
              error={errors.reference?.message}
              {...register('reference')}
            />
            {serverError ? <Alert variant="error">{serverError}</Alert> : null}
            <DialogFooter>
              <Button variant="secondary" onClick={close} disabled={markPaid.isPending}>
                Cancel
              </Button>
              <Button type="submit" loading={markPaid.isPending}>
                Mark as paid
              </Button>
            </DialogFooter>
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
