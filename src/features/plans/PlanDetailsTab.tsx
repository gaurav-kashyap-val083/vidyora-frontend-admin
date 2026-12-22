import { useState } from 'react';

import { adminToast } from '@/components/ui/adminToast';
import { describeApiError } from '@/features/finance/apiError';
import { useUpdatePlan, type AdminPlan } from '@/lib/api/endpoints/plans';

import { PlanDetailsForm } from './PlanDetailsForm';
import type { PlanDetailsValues } from './planDetailsSchema';

export function PlanDetailsTab({ plan }: { plan: AdminPlan }) {
  const update = useUpdatePlan(plan.id);
  const [serverError, setServerError] = useState<string>();

  const submit = (values: PlanDetailsValues) => {
    setServerError(undefined);
    update.mutate(
      {
        name: values.name.trim(),
        description: values.description.trim() || null,
        position: values.position,
        is_public: values.is_public,
        is_active: values.is_active,
        highlight: values.highlight,
      },
      {
        onSuccess: () => adminToast.success(`${values.name.trim()} saved`),
        onError: (error) => setServerError(describeApiError(error).message),
      },
    );
  };

  return (
    <PlanDetailsForm
      mode="edit"
      // Remount with fresh defaults after the server confirms a change.
      key={`${plan.id}-${plan.name}-${plan.position}-${plan.is_active}-${plan.is_public}-${plan.highlight}-${plan.description ?? ''}`}
      defaultValues={{
        key: plan.key,
        name: plan.name,
        description: plan.description ?? '',
        position: plan.position,
        is_public: plan.is_public,
        is_active: plan.is_active,
        highlight: plan.highlight,
      }}
      submitLabel="Save changes"
      submitting={update.isPending}
      serverError={serverError}
      onSubmit={submit}
    />
  );
}
