// Sentry DSNs are public identifiers (they are sent to the browser by design). Forks should set
// VITE_SENTRY_DSN to their own project instead of reporting into Kinora's.
export const SENTRY_DSN =
  import.meta.env.VITE_SENTRY_DSN ||
  'https://671d1557037f6e57ad72e678f5d16229@o4512245546221568.ingest.us.sentry.io/4512501870362624';

export const SENTRY_ENVIRONMENT = import.meta.env.VITE_SENTRY_ENVIRONMENT || import.meta.env.MODE;

export const SENTRY_RELEASE = import.meta.env.VITE_SENTRY_RELEASE || undefined;
