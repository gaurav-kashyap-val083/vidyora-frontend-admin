import { zodResolver } from '@/lib/forms/zodResolver';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';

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
import { RadioGroup } from '@/components/ui/RadioGroup';
import { Select } from '@/components/ui/Select';
import { describeApiError } from '@/features/finance/apiError';
import { useCreateCoupon } from '@/lib/api/endpoints/coupons';
import { useAdminPlans } from '@/lib/api/endpoints/plans';
import { SUPPORTED_CURRENCIES, type SupportedCurrency } from '@/lib/utils/money';

import { CouponPlanPicker } from './CouponPlanPicker';
import {
  APPLIES_TO_OPTIONS,
  couponCreateSchema,
  DURATION_OPTIONS,
  EMPTY_COUPON,
  toCouponCreateBody,
  type CouponCreateValues,
} from './couponSchema';

const CURRENCY_OPTIONS = SUPPORTED_CURRENCIES.map((value) => ({ value, label: value }));

export function CouponCreateDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const create = useCreateCoupon();
  const plans = useAdminPlans();
  const [serverError, setServerError] = useState<string>();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CouponCreateValues>({
    resolver: zodResolver(couponCreateSchema),
    defaultValues: EMPTY_COUPON,
  });
  const discountType = useWatch({ control, name: 'discount_type' });
  const appliesTo = useWatch({ control, name: 'applies_to' });
  const duration = useWatch({ control, name: 'duration' });
  const currency = useWatch({ control, name: 'currency' });

  const close = (next: boolean) => {
    if (!next) {
      reset();
      setServerError(undefined);
    }
    onOpenChange(next);
  };

  const submit = (values: CouponCreateValues) => {
    setServerError(undefined);
    create.mutate(toCouponCreateBody(values), {
      onSuccess: (coupon) => {
        adminToast.success(`Coupon ${coupon.code} created`);
        close(false);
      },
      onError: (error) => setServerError(describeApiError(error).message),
    });
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent size="lg">
        <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>New coupon</DialogTitle>
            <DialogDescription>
              The code, discount and scope can’t be changed after creation. Limits and the end date
              can.
            </DialogDescription>
          </DialogHeader>

          <Input
            label="Code"
            className="font-mono uppercase"
            autoComplete="off"
            hint="4-20 characters, A-Z and 0-9."
            error={errors.code?.message}
            {...register('code')}
          />

          <Controller
            control={control}
            name="discount_type"
            render={({ field }) => (
              <RadioGroup
                legend="Discount type"
                orientation="horizontal"
                value={field.value}
                onValueChange={field.onChange}
                options={[
                  { value: 'percent', label: 'Percent off' },
                  { value: 'fixed', label: 'Fixed amount off' },
                ]}
              />
            )}
          />
          {discountType === 'percent' ? (
            <Input
              label="Percent off"
              inputMode="numeric"
              error={errors.percent_off?.message}
              {...register('percent_off')}
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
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
              <Input
                label={`Amount off (${currency})`}
                inputMode="decimal"
                error={errors.amount?.message}
                {...register('amount')}
              />
            </div>
          )}

          <Controller
            control={control}
            name="applies_to"
            render={({ field }) => (
              <Select
                label="Applies to"
                value={field.value}
                onValueChange={field.onChange}
                options={[...APPLIES_TO_OPTIONS]}
              />
            )}
          />
          {appliesTo === 'plans' || appliesTo === 'all' ? (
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

          <div className="grid gap-3 sm:grid-cols-2">
            <Controller
              control={control}
              name="duration"
              render={({ field }) => (
                <Select
                  label="Subscription duration"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={[...DURATION_OPTIONS]}
                />
              )}
            />
            {duration === 'repeating' ? (
              <Input
                label="Number of months"
                inputMode="numeric"
                error={errors.duration_months?.message}
                {...register('duration_months')}
              />
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Max redemptions"
              inputMode="numeric"
              hint="Leave empty for no cap."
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
            <Input
              label="Valid from"
              type="datetime-local"
              hint="Empty means now."
              error={errors.valid_from?.message}
              {...register('valid_from')}
            />
            <Input
              label="Valid until"
              type="datetime-local"
              hint="Empty means no end date."
              error={errors.valid_to?.message}
              {...register('valid_to')}
            />
          </div>
          <Checkbox
            label="First purchase only"
            description="Only buyers who haven’t paid before can use it."
            {...register('first_purchase_only')}
          />

          {serverError ? <Alert variant="error">{serverError}</Alert> : null}

          <DialogFooter>
            <Button variant="secondary" onClick={() => close(false)} disabled={create.isPending}>
              Cancel
            </Button>
            <Button type="submit" loading={create.isPending}>
              Create coupon
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
