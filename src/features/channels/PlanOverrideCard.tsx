import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { SelectField } from '@/components/layout/FormFields';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { adminPanelApi, type AdminChannelDetail } from '@/lib/api/endpoints/adminPanel';
import { adminPlansApi } from '@/lib/api/endpoints/adminPlans';
import { getErrorMessage } from '@/lib/utils/format';

export function PlanOverrideCard({ channel }: { channel: AdminChannelDetail }) {
  const queryClient = useQueryClient();
  const [planId, setPlanId] = useState('');
  const [confirming, setConfirming] = useState(false);
  const plans = useQuery({
    queryKey: ['admin', 'plans'],
    queryFn: ({ signal }) => adminPlansApi.list(signal),
  });
  const override = useMutation({
    mutationFn: (reason: string) => adminPanelApi.planOverride(channel.id, planId, reason),
    onSuccess: () => {
      setConfirming(false);
      setPlanId('');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'channels'] });
    },
  });
  const target = plans.data?.find((plan) => plan.id === planId);
  const plansError = getErrorMessage(plans.error);

  return (
    <div className="space-y-3 rounded-xl border border-line bg-surface p-5 shadow-xs">
      <h2 className="text-sm font-semibold text-fg">Plan override</h2>
      {plansError ? <Alert variant="error">Could not load plans. {plansError}</Alert> : null}
      <div className="flex flex-wrap items-end gap-3">
        <SelectField
          label="New plan"
          className="w-56"
          value={planId}
          disabled={plans.isPending}
          onChange={(event) => setPlanId(event.target.value)}
        >
          <option value="">Select a plan</option>
          {plans.data
            ?.filter((plan) => plan.id !== channel.plan_id)
            .map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name}
              </option>
            ))}
        </SelectField>
        <Button
          disabled={!planId}
          onClick={() => {
            override.reset();
            setConfirming(true);
          }}
        >
          Override plan
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        title="Override channel plan"
        description={`Move ${channel.name} from ${channel.plan_key} to ${target?.name ?? 'the selected plan'}?`}
        confirmLabel="Override plan"
        requireReason
        pending={override.isPending}
        error={getErrorMessage(override.error)}
        onClose={() => setConfirming(false)}
        onConfirm={(reason) => override.mutate(reason)}
      />
    </div>
  );
}
