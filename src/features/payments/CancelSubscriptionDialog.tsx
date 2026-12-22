import { useState } from 'react';

import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { adminToast } from '@/components/ui/adminToast';
import { describeApiError } from '@/features/finance/apiError';
import { formatDate } from '@/features/finance/formatDate';
import { useCancelSubscription, type AdminSubscription } from '@/lib/api/endpoints/payments';

/** POST /admin/subscriptions/{id}/cancel: ends the plan at the period end (finance and above). */
export function CancelSubscriptionDialog({
  subscription,
  onClose,
}: {
  subscription: AdminSubscription | null;
  onClose: () => void;
}) {
  const cancel = useCancelSubscription();
  const [serverError, setServerError] = useState<string>();

  const close = () => {
    setServerError(undefined);
    cancel.reset();
    onClose();
  };

  return (
    <ConfirmDialog
      open={subscription !== null}
      onOpenChange={(open) => (open ? undefined : close())}
      title="Cancel this subscription?"
      description={
        subscription ? (
          <>
            {subscription.channel_name} (@{subscription.channel_handle}) keeps its{' '}
            {subscription.plan_key} plan until {formatDate(subscription.current_period_end)} and
            won’t renew after that.
          </>
        ) : (
          ''
        )
      }
      confirmLabel="Cancel subscription"
      loading={cancel.isPending}
      errorMessage={serverError}
      onConfirm={async ({ reason }) => {
        if (!subscription) return;
        setServerError(undefined);
        try {
          await cancel.mutateAsync({ subscriptionId: subscription.id, reason });
          adminToast.success('Subscription set to cancel', 'Recorded in the audit log.');
          close();
        } catch (error) {
          setServerError(describeApiError(error).message);
        }
      }}
    />
  );
}
