import { zodResolver } from '@/lib/forms/zodResolver';
import { format } from 'date-fns';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { Alert } from '@/components/ui/Alert';
import { adminToast } from '@/components/ui/adminToast';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { describeApiError } from '@/features/finance/apiError';
import { useUpdateCoupon, type Coupon } from '@/lib/api/endpoints/coupons';
import { useAdminPlans } from '@/lib/api/endpoints/plans';

import { CouponPlanPicker } from './CouponPlanPicker';

const schema = z.object({
  is_active: z.boolean(),
  first_purchase_only: z.boolean(),
  max_redemptions: z.string(),
  per_user_limit: z
    .number({ error: 'Enter a limit from 1 to 100.' })
    .int('Use a whole number.')
    .min(1, 'Enter a limit from 1 to 100.')
    .max(100, 'Enter a limit from 1 to 100.'),
  valid_to: z.string(),
  plan_ids: z.array(z.string()),
});
type Values = z.infer<typeof schema>;

const LOCAL = "yyyy-MM-dd'T'HH:mm";

export function CouponEditDialog({
  coupon,
  onClose,
  onSaved,
}: {
  coupon: Coupon;
  onClose: () => void;
  onSaved: (coupon: Coupon) => void;
}) {
  const update = useUpdateCoupon(coupon.id);
  const plans = useAdminPlans();
  const [serverError, setServerError] = useState<string>();
  const planScoped = coupon.applies_to === 'plans' || coupon.applies_to === 'all';
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      is_active: coupon.is_active,
      first_purchase_only: coupon.first_purchase_only,
      max_redemptions: coupon.max_redemptions ? String(coupon.max_redemptions) : '',
      per_user_limit: coupon.per_user_limit,
      valid_to: coupon.valid_to ? format(new Date(coupon.valid_to), LOCAL) : '',
      plan_ids: coupon.plan_ids ?? [],
    },
  });

  const submit = (values: Values) => {
    setServerError(undefined);
    const max = values.max_redemptions.trim();
    if (max !== '' && !(/^\d+$/.test(max) && Number(max) >= 1 && Number(max) <= 10_000_000)) {
      setError('max_redemptions', { message: 'Enter a whole number of at least 1.' });
      return;
    }
    update.mutate(
      {
        is_active: values.is_active,
        first_purchase_only: values.first_purchase_only,
        per_user_limit: values.per_user_limit,
        ...(max !== '' ? { max_redemptions: Number(max) } : {}),
        ...(values.valid_to ? { valid_to: new Date(values.valid_to).toISOString() } : {}),
        ...(planScoped ? { plan_ids: values.plan_ids } : {}),
      },
      {
        onSuccess: (saved) => {
          adminToast.success(`Coupon ${saved.code} saved`);
          onSaved(saved);
          onClose();
        },
        onError: (error) => setServerError(describeApiError(error).message),
      },
    );
  };

  return (
    <Dialog open onOpenChange={(open) => (!open && !update.isPending ? onClose() : undefined)}>
      <DialogContent size="md">
        <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              Edit coupon <span className="font-mono">{coupon.code}</span>
            </DialogTitle>
            <DialogDescription>
              Existing redemptions stay valid. Changes apply to future checkouts.
            </DialogDescription>
          </DialogHeader>

          <Controller
            control={control}
            name="is_active"
            render={({ field }) => (
              <Switch
                label="Active"
                description="Turn off to stop new redemptions straight away."
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Max redemptions"
              inputMode="numeric"
              hint={`Used so far: ${coupon.redemption_count}`}
              error={errors.max_redemptions?.message}
              {...register('max_redemptions')}
            />
            <Input
              label="Per-user limit"
              type="number"
              min={1}
              max={100}
              error={errors.per_user_limit?.message}
              {...register('per_user_limit', { valueAsNumber: true })}
            />
          </div>
          <Input
            label="Valid until"
            type="datetime-local"
            error={errors.valid_to?.message}
            {...register('valid_to')}
          />
          <Checkbox label="First purchase only" {...register('first_purchase_only')} />
          {planScoped ? (
            <Controller
              control={control}
              name="plan_ids"
              render={({ field }) => (
                <CouponPlanPicker
                  plans={plans.data ?? []}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          ) : null}

          {serverError ? <Alert variant="error">{serverError}</Alert> : null}

          <DialogFooter>
            <Button variant="secondary" onClick={onClose} disabled={update.isPending}>
              Cancel
            </Button>
            <Button type="submit" loading={update.isPending}>
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
