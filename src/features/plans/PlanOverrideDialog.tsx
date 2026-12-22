import { zodResolver } from '@/lib/forms/zodResolver';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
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
import { Textarea } from '@/components/ui/Textarea';
import { describeApiError } from '@/features/finance/apiError';
import { useAdminPlans, usePlanOverride } from '@/lib/api/endpoints/plans';

const schema = z.object({
  plan_id: z.string().min(1, 'Choose the plan to give this channel.'),
  reason: z
    .string()
    .trim()
    .min(3, 'Add a reason (at least 3 characters). It is saved to the audit log.')
    .max(255, 'Keep the reason under 255 characters.'),
  expires_at: z.string(),
});

type Values = z.infer<typeof schema>;

export interface PlanOverrideDialogProps {
  channelId: string;
  /** Shown in the title, e.g. "@creator-handle". */
  channelLabel?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

/**
 * Comps a plan to a channel (POST /admin/channels/{id}/plan-override). The server requires the
 * finance role; render the trigger inside `<RoleGate minRole="finance">`.
 */
export function PlanOverrideDialog({
  channelId,
  channelLabel,
  open,
  onOpenChange,
  onSuccess,
}: PlanOverrideDialogProps) {
  const plans = useAdminPlans();
  const override = usePlanOverride(channelId);
  const [serverError, setServerError] = useState<string>();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { plan_id: '', reason: '', expires_at: '' },
  });

  const close = (next: boolean) => {
    if (!next) {
      reset();
      setServerError(undefined);
    }
    onOpenChange(next);
  };

  const submit = (values: Values) => {
    setServerError(undefined);
    override.mutate(
      {
        plan_id: values.plan_id,
        reason: values.reason.trim(),
        expires_at: values.expires_at ? new Date(values.expires_at).toISOString() : null,
      },
      {
        onSuccess: (result) => {
          adminToast.success(
            `${result.plan_key} plan applied`,
            result.expires_at ? 'The override expires on the date you set.' : 'No expiry set.',
          );
          onSuccess?.();
          close(false);
        },
        onError: (error) => setServerError(describeApiError(error).message),
      },
    );
  };

  const options = (plans.data ?? [])
    .filter((plan) => plan.is_active)
    .map((plan) => ({ value: plan.id, label: plan.name }));

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent size="md">
        <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>Override plan{channelLabel ? `: ${channelLabel}` : ''}</DialogTitle>
            <DialogDescription>
              Give this channel a plan without charging it. Add an expiry to switch it back
              automatically.
            </DialogDescription>
          </DialogHeader>

          {plans.isError ? (
            <Alert
              variant="error"
              action={
                <Button size="sm" variant="secondary" onClick={() => void plans.refetch()}>
                  Retry
                </Button>
              }
            >
              Couldn’t load the plans.
            </Alert>
          ) : (
            <Controller
              control={control}
              name="plan_id"
              render={({ field }) => (
                <Select
                  label="Plan"
                  placeholder={plans.isLoading ? 'Loading plans…' : 'Choose a plan'}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={options}
                  disabled={plans.isLoading}
                  error={errors.plan_id?.message}
                />
              )}
            />
          )}
          <Textarea
            label="Reason (saved to the audit log)"
            error={errors.reason?.message}
            {...register('reason')}
          />
          <Input
            label="Expires (optional)"
            type="datetime-local"
            hint="Leave empty for no expiry. Must be in the future."
            error={errors.expires_at?.message}
            {...register('expires_at')}
          />

          {serverError ? <Alert variant="error">{serverError}</Alert> : null}

          <DialogFooter>
            <Button variant="secondary" onClick={() => close(false)} disabled={override.isPending}>
              Cancel
            </Button>
            <Button type="submit" loading={override.isPending}>
              Apply override
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
