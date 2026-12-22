import { useState } from 'react';

import { adminToast } from '@/components/ui/adminToast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { describeApiError } from '@/features/finance/apiError';
import { useCreatePlan } from '@/lib/api/endpoints/plans';

import { PlanDetailsForm } from './PlanDetailsForm';
import { EMPTY_PLAN_DETAILS, type PlanDetailsValues } from './planDetailsSchema';

export function PlanCreateDialog({
  open,
  onOpenChange,
  nextPosition,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nextPosition: number;
}) {
  const create = useCreatePlan();
  const [serverError, setServerError] = useState<string>();

  const submit = (values: PlanDetailsValues) => {
    setServerError(undefined);
    create.mutate(
      {
        key: values.key,
        name: values.name.trim(),
        description: values.description.trim() || null,
        position: values.position,
        is_public: values.is_public,
        is_active: values.is_active,
        highlight: values.highlight,
      },
      {
        onSuccess: (plan) => {
          adminToast.success(`${plan.name} created`, 'Add prices and features next.');
          onOpenChange(false);
        },
        onError: (error) => setServerError(describeApiError(error).message),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>New plan</DialogTitle>
          <DialogDescription>
            Create the plan first, then add its prices and feature limits.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <PlanDetailsForm
            mode="create"
            defaultValues={{ ...EMPTY_PLAN_DETAILS, position: nextPosition }}
            submitLabel="Create plan"
            submitting={create.isPending}
            serverError={serverError}
            onSubmit={submit}
            onCancel={() => onOpenChange(false)}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
