import { zodResolver } from '@/lib/forms/zodResolver';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Alert } from '@/components/ui/Alert';
import { adminToast } from '@/components/ui/adminToast';
import { Button } from '@/components/ui/Button';
import { Combobox } from '@/components/ui/Combobox';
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
import { useAdminChannels } from '@/lib/api/endpoints/adminChannels';
import { useQueuePayout } from '@/lib/api/endpoints/payments';
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { formatMoney, SUPPORTED_CURRENCIES } from '@/lib/utils/money';

import {
  payoutAmountMinor,
  payoutErrorMessage,
  payoutSchema,
  type PayoutFormValues,
} from './payoutForm';

const CURRENCY_OPTIONS = SUPPORTED_CURRENCIES.map((value) => ({ value, label: value }));

interface ChannelChoice {
  id: string;
  label: string;
}

/** Mounted only while the dialog is open, so every open gets its own Idempotency-Key. */
function CreatePayoutForm({ onClose }: { onClose: () => void }) {
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [search, setSearch] = useState('');
  const [chosen, setChosen] = useState<ChannelChoice | null>(null);
  const [serverError, setServerError] = useState<string>();
  const debouncedSearch = useDebouncedValue(search, 250);
  const channels = useAdminChannels({ q: debouncedSearch || undefined, page_size: 20 });
  const queue = useQueuePayout();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PayoutFormValues>({
    resolver: zodResolver(payoutSchema),
    defaultValues: { channel_id: '', currency: 'INR', amount: '' },
  });
  const currency = watch('currency');
  const channelId = watch('channel_id');

  const options = useMemo(() => {
    const found = (channels.data?.items ?? []).map((channel) => ({
      value: channel.id,
      label: `${channel.name} (@${channel.handle})`,
    }));
    if (chosen && !found.some((option) => option.value === chosen.id)) {
      found.unshift({ value: chosen.id, label: chosen.label });
    }
    return found;
  }, [channels.data, chosen]);

  const submit = (values: PayoutFormValues) => {
    setServerError(undefined);
    const amount = payoutAmountMinor(values);
    queue.mutate(
      {
        idempotencyKey,
        body: {
          channel_id: values.channel_id,
          currency: values.currency,
          ...(amount === null ? {} : { amount_minor: amount }),
        },
      },
      {
        onSuccess: (payout) => {
          adminToast.success(
            'Payout queued',
            `${formatMoney(payout.amount_minor, payout.currency)} for ${payout.channel_name}. Mark it paid once the transfer goes out.`,
          );
          onClose();
        },
        onError: (error) => setServerError(payoutErrorMessage(error)),
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <DialogHeader>
        <DialogTitle>Create payout</DialogTitle>
        <DialogDescription>
          Queue a payout from a channel’s available earnings. It stays pending until you mark it
          paid.
        </DialogDescription>
      </DialogHeader>
      <Combobox
        label="Channel"
        placeholder="Search by channel name or handle"
        options={options}
        value={channelId || null}
        loading={channels.isFetching}
        onQueryChange={setSearch}
        onValueChange={(value) => {
          const option = options.find((item) => item.value === value);
          setChosen(option && value ? { id: value, label: option.label } : null);
          setValue('channel_id', value ?? '', { shouldValidate: true });
        }}
        error={errors.channel_id?.message}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Currency"
          value={currency}
          onValueChange={(value) =>
            setValue('currency', value as PayoutFormValues['currency'], { shouldValidate: true })
          }
          options={CURRENCY_OPTIONS}
        />
        <Input
          label={`Amount (${currency}, optional)`}
          inputMode="decimal"
          autoComplete="off"
          placeholder="Full available balance"
          hint="Leave empty to pay out the full available balance."
          error={errors.amount?.message}
          {...register('amount')}
        />
      </div>
      <p className="text-xs text-fg-muted">
        The server checks the amount against the channel’s available balance, minus payouts already
        queued, and rejects anything above it.
      </p>
      {serverError ? <Alert variant="error">{serverError}</Alert> : null}
      <DialogFooter>
        <Button variant="secondary" onClick={onClose} disabled={queue.isPending}>
          Cancel
        </Button>
        <Button type="submit" loading={queue.isPending}>
          Queue payout
        </Button>
      </DialogFooter>
    </form>
  );
}

export function CreatePayoutDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm">
        <CreatePayoutForm onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
