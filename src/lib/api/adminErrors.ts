import { ApiClientError } from '@/lib/api/client';

export const ROLE_INSUFFICIENT_MESSAGE =
  "Your admin role doesn't allow this action. Ask a super admin if you need access.";

export function isRoleInsufficient(error: unknown): boolean {
  return error instanceof ApiClientError && error.code === 'ADMIN_ROLE_INSUFFICIENT';
}

/** Maps an API failure to plain, admin-facing copy. The server message is already user-safe. */
export function adminErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Try again in a moment.',
): string {
  if (isRoleInsufficient(error)) return ROLE_INSUFFICIENT_MESSAGE;
  if (error instanceof ApiClientError) {
    if (error.code === 'RATE_LIMITED' || error.status === 429) {
      return 'Too many requests. Wait a moment and try again.';
    }
    return error.message || fallback;
  }
  return fallback;
}

export function errorRequestId(error: unknown): string | undefined {
  return error instanceof ApiClientError && error.requestId !== 'unknown'
    ? error.requestId
    : undefined;
}
