import { adminErrorMessage } from '@/lib/api/adminErrors';
import { ApiClientError } from '@/lib/api/client';

/** Test sends are capped per admin. The API puts the wait (seconds) in `details[retry_after]`. */
export function testSendErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError && (error.status === 429 || error.code === 'RATE_LIMITED')) {
    const seconds = Number(error.details.find((d) => d.field === 'retry_after')?.message);
    if (Number.isFinite(seconds) && seconds > 0) {
      const minutes = Math.ceil(seconds / 60);
      return `You've sent too many test emails. Try again in ${minutes} ${
        minutes === 1 ? 'minute' : 'minutes'
      }.`;
    }
    return "You've sent too many test emails. Try again in a little while.";
  }
  if (error instanceof ApiClientError && error.code === 'TEMPLATE_NOT_FOUND') {
    return 'This template no longer exists. Refresh the list and try again.';
  }
  return adminErrorMessage(error, "Couldn't send the test email. Try again in a moment.");
}
