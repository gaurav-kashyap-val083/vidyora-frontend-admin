import { adminErrorMessage, errorRequestId, isRoleInsufficient } from '@/lib/api/adminErrors';

/** Props for DataTable's `error` slot. */
export function tableError(error: unknown, onRetry: () => void, title?: string) {
  if (!error) return null;
  return {
    title: isRoleInsufficient(error) ? "You don't have access to this" : title,
    description: adminErrorMessage(error),
    onRetry: isRoleInsufficient(error) ? undefined : onRetry,
    requestId: errorRequestId(error),
  };
}
