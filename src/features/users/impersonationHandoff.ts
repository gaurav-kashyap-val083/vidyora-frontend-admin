import type { ImpersonationOut } from '@/lib/api/endpoints/adminUsers';

export const IMPERSONATION_READY = 'vidyora:impersonation-ready';
export const IMPERSONATION_START = 'vidyora:impersonation-start';
const HANDOFF_TIMEOUT_MS = 30_000;

export class HandoffError extends Error {}

/**
 * Opens the learner app and passes the read-only impersonation token over postMessage once the
 * learner tab announces it is ready. The token never touches a URL, storage or a log line, and is
 * only delivered to the configured learner origin.
 */
export function startImpersonationHandoff(session: ImpersonationOut): void {
  const base = import.meta.env.VITE_LEARNER_APP_URL;
  if (!base) throw new HandoffError("The learner app address isn't configured for this admin app.");

  const origin = new URL(base).origin;
  const target = window.open(`${origin}/impersonate`, '_blank');
  if (!target)
    throw new HandoffError('Your browser blocked the new tab. Allow pop-ups and try again.');

  const cleanup = () => {
    window.removeEventListener('message', onMessage);
    window.clearTimeout(timer);
  };
  const onMessage = (event: MessageEvent) => {
    const data: unknown = event.data;
    const isReady =
      typeof data === 'object' &&
      data !== null &&
      (data as { type?: unknown }).type === IMPERSONATION_READY;
    if (event.origin !== origin || event.source !== target || !isReady) return;
    target.postMessage(
      {
        type: IMPERSONATION_START,
        access_token: session.access_token,
        expires_in: session.expires_in,
        impersonated_user_id: session.impersonated_user_id,
        impersonator_id: session.impersonator_id,
        read_only: true,
      },
      origin,
    );
    cleanup();
  };
  const timer = window.setTimeout(cleanup, HANDOFF_TIMEOUT_MS);
  window.addEventListener('message', onMessage);
}
