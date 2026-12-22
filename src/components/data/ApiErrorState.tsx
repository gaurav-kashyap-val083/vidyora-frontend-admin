import { Lock } from 'lucide-react';

import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { adminErrorMessage, errorRequestId, isRoleInsufficient } from '@/lib/api/adminErrors';

export interface ApiErrorStateProps {
  error: unknown;
  title?: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}

/** Full error block for a failed query; shows the role message for ADMIN_ROLE_INSUFFICIENT. */
export function ApiErrorState({ error, title, onRetry, retrying, className }: ApiErrorStateProps) {
  if (isRoleInsufficient(error)) {
    return (
      <EmptyState
        className={className}
        icon={<Lock className="h-6 w-6" strokeWidth={1.75} />}
        title="You don't have access to this"
        description={adminErrorMessage(error)}
      />
    );
  }
  return (
    <ErrorState
      className={className}
      title={title}
      description={adminErrorMessage(error)}
      requestId={errorRequestId(error)}
      onRetry={onRetry}
      retrying={retrying}
    />
  );
}
