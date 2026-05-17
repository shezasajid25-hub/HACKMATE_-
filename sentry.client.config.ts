import * as Sentry from "@sentry/nextjs";

const SENTRY_DSN = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry?.init({
  dsn: SENTRY_DSN,

  // Adjust this value in production, or use tracesSampler for greater control
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,

  replaysOnErrorSampleRate: 1.0,

  // This sets the sample rate to be 10%. You may want this to be 100% while
  // in development and sample at a lower rate in production
  replaysSessionSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,

  // Integrations for browser monitoring
  integrations: [
    Sentry?.replayIntegration({
      // Additional Replay configuration goes in here, for example:
      maskAllText: true,
      blockAllMedia: true,
    }),
    Sentry?.browserTracingIntegration(),
  ],

  // Environment
  environment: process.env.NODE_ENV,

  // Release tracking
  release: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA,

  // Ignore specific errors
  ignoreErrors: [
    // Browser extensions
    "top.GLOBALS",
    "chrome-extension://",
    "moz-extension://",
    // Network errors
    "NetworkError",
    "Network request failed",
    // Random plugins/extensions
    "ResizeObserver loop limit exceeded",
    "Non-Error promise rejection captured",
  ],

  // Filter out sensitive data
  beforeSend(event, _hint) {
    // Don't send events in development
    if (process.env.NODE_ENV === "development") {
      return null;
    }

    // Filter out sensitive information
    if (event?.request) {
      delete event?.request?.cookies;
      delete event?.request?.headers;
    }

    // Remove sensitive query params
    if (event?.request?.url) {
      const url = new URL(event.request.url);
      url?.searchParams?.delete("token");
      url?.searchParams?.delete("key");
      url?.searchParams?.delete("secret");
      event.request.url = url?.toString();
    }

    return event;
  },
});
