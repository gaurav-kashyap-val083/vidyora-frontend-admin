import type { AppEnvironment } from '@/config/env';

/** Strip above the shell on every non-production environment; renders nothing in production. */
export function EnvironmentRibbon({ environment }: { environment: AppEnvironment }) {
  if (environment === 'production') return null;
  return (
    <div
      role="status"
      className="bg-ember-100 px-4 py-1 text-center text-xs font-semibold text-ember-800 dark:bg-ember-900 dark:text-ember-100"
    >
      {environment === 'staging'
        ? 'Staging'
        : environment === 'development'
          ? 'Development'
          : 'Local'}{' '}
      environment. Data here is not real customer data.
    </div>
  );
}
