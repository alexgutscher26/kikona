import * as Sentry from '@sentry/react';
import { SENTRY_DSN, SENTRY_ENVIRONMENT, SENTRY_RELEASE } from '../constants/monitoring';

let started = false;

/**
 * Runtime error monitoring. Only reports from production builds: local development stays quiet, and
 * the SDK is disabled entirely when no DSN is configured.
 */
export const initMonitoring = () => {
  if (started || typeof window === 'undefined' || !SENTRY_DSN) return;
  started = true;

  Sentry.init({
    dsn: SENTRY_DSN,
    environment: SENTRY_ENVIRONMENT,
    release: SENTRY_RELEASE,
    enabled: SENTRY_ENVIRONMENT === 'production',
    sendDefaultPii: false,
    tracesSampleRate: 0.05,
    // Error boundaries, WebGL driver resets and extension noise are not actionable for this site.
    ignoreErrors: [
      /ResizeObserver loop/i,
      /TransactionInactiveError/i,
      /^Script error\.?$/,
      /ChunkLoadError|Loading chunk .* failed/i,
      /(?:chrome|moz|safari|safari-web)-extension:\/\//i,
      /__firefox__|GM_/
    ]
  });
};

export const captureRouteError = (error, info) => {
  Sentry.captureException(error, {
    contexts: {
      react: {
        componentStack: info?.componentStack
      }
    }
  });
};
