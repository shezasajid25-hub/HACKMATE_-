import * as Sentry from "@sentry/nextjs";

const SENTRY_DSN = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry?.init({
  dsn: SENTRY_DSN,

  // Adjust this value in production, or use tracesSampler for greater control
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,

  // Environment
  environment: process.env.NODE_ENV,

  // Release tracking
  release: process.env.VERCEL_GIT_COMMIT_SHA,

  // Integrations
  integrations: [Sentry?.httpIntegration(), Sentry?.prismaIntegration()],

  // Ignore specific errors
  ignoreErrors: ["ECONNREFUSED", "ETIMEDOUT", "ENOTFOUND", "NetworkError"],

  // Filter out sensitive data
  beforeSend(event, _hint) {
    // Don't send events in development
    if (process.env.NODE_ENV === "development") {
      return null;
    }

    // Filter out sensitive information
    if (event?.request) {
      delete event?.request?.cookies;

      // Redact authorization headers
      if (event?.request?.headers) {
        event.request.headers = {
          ...event?.request?.headers,
          authorization: "[Filtered]",
          cookie: "[Filtered]",
        };
      }
    }

    // Remove sensitive query params
    if (event?.request?.url) {
      try {
        const url = new URL(event.request.url);
        url?.searchParams?.delete("token");
        url?.searchParams?.delete("key");
        url?.searchParams?.delete("secret");
        url?.searchParams?.delete("password");
        event.request.url = url?.toString();
      } catch {
        // Invalid URL, skip
      }
    }

    // Filter database connection strings
    if (event?.extra) {
      const filtered = { ...event?.extra };
      Object.keys(filtered)?.forEach((key) => {
        if (
          typeof filtered?.[key] === "string" &&
          (filtered?.[key]?.includes("postgresql://") || filtered?.[key]?.includes("redis://"))
        ) {
          filtered[key] = "[Filtered Connection String]";
        }
      });
      event.extra = filtered;
    }

    return event;
  },

  // Custom error grouping
  beforeSendTransaction(event) {
    // Don't send transactions in development
    if (process.env.NODE_ENV === "development") {
      return null;
    }

    return event;
  },
});
