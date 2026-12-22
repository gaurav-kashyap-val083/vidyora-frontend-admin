/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_SENTRY_DSN?: string;
  readonly VITE_APP_ENV?: string;
  /** Origin of the learner app; target of the read-only impersonation hand-off. */
  readonly VITE_LEARNER_APP_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
