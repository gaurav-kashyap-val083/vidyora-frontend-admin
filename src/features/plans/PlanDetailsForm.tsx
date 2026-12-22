import { zodResolver } from '@/lib/forms/zodResolver';
import { Controller, useForm } from 'react-hook-form';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';

import { planDetailsSchema, type PlanDetailsValues } from './planDetailsSchema';

export interface PlanDetailsFormProps {
  mode: 'create' | 'edit';
  defaultValues: PlanDetailsValues;
  submitLabel: string;
  submitting?: boolean;
  serverError?: string;
  onSubmit: (values: PlanDetailsValues) => void;
  onCancel?: () => void;
}

export function PlanDetailsForm({
  mode,
  defaultValues,
  submitLabel,
  submitting,
  serverError,
  onSubmit,
  onCancel,
}: PlanDetailsFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<PlanDetailsValues>({
    resolver: zodResolver(planDetailsSchema),
    defaultValues,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Input
        label="Plan key"
        hint={
          mode === 'edit'
            ? 'The key can’t change after creation.'
            : 'Used in code and APIs, e.g. pro.'
        }
        className="font-mono"
        autoComplete="off"
        readOnly={mode === 'edit'}
        error={errors.key?.message}
        {...register('key')}
      />
      <Input label="Name" error={errors.name?.message} {...register('name')} />
      <Textarea
        label="Description"
        hint="Shown to creators on the pricing page."
        error={errors.description?.message}
        {...register('description')}
      />
      <Input
        label="Display position"
        type="number"
        min={1}
        max={100}
        hint="Lower numbers appear first."
        error={errors.position?.message}
        {...register('position', { valueAsNumber: true })}
      />
      <div className="space-y-3 rounded-xl border border-line p-3">
        <Controller
          control={control}
          name="is_active"
          render={({ field }) => (
            <Switch
              label="Active"
              description="Deactivated plans are hidden from new buyers. Current subscribers keep them."
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
        <Controller
          control={control}
          name="is_public"
          render={({ field }) => (
            <Switch
              label="Public"
              description="Listed on the public pricing page."
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
        <Controller
          control={control}
          name="highlight"
          render={({ field }) => (
            <Switch
              label="Highlight"
              description="Marks this plan as the recommended one."
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
      </div>
      {serverError ? <Alert variant="error">{serverError}</Alert> : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" loading={submitting} disabled={mode === 'edit' && !isDirty}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
