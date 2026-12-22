export type AppEnvironment = 'production' | 'staging' | 'development' | 'local';

const KNOWN: AppEnvironment[] = ['production', 'staging', 'development', 'local'];

export function resolveEnvironment(value: string | undefined, mode: string): AppEnvironment {
  const raw = (value ?? (mode === 'production' ? 'production' : 'local')).toLowerCase();
  return (KNOWN as string[]).includes(raw) ? (raw as AppEnvironment) : 'local';
}

export const APP_ENVIRONMENT: AppEnvironment = resolveEnvironment(
  import.meta.env.VITE_APP_ENV,
  import.meta.env.MODE,
);
