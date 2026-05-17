import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "./redis";

type RouteContext = { params?: unknown };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RouteHandler = (request: NextRequest, ...args: any[]) => Promise<NextResponse>;

/**
 * Rate limit configuration for different endpoints
 */
export const RATE_LIMIT_CONFIG = {
  AUTH: {
    limit: 5,
    windowSeconds: 60,
  },
  API: {
    limit: 100,
    windowSeconds: 60,
  },
  PUBLIC: {
    limit: 200,
    windowSeconds: 60,
  },
  SEARCH: {
    limit: 50,
    windowSeconds: 60,
  },
  WRITE: {
    limit: 30,
    windowSeconds: 60,
  },
} as const;

/**
 * Get client identifier from request
 */
function getClientIdentifier(request: NextRequest): string {
  const userId = request.headers.get("x-user-id");
  if (userId) {
    return `user:${userId}`;
  }

  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const ip = forwarded ? forwarded.split(",")[0] : realIp || "unknown";
  return `ip:${ip}`;
}

/**
 * Rate limit middleware function
 */
export async function rateLimitMiddleware(
  request: NextRequest,
  config: { limit: number; windowSeconds: number } = RATE_LIMIT_CONFIG.API
): Promise<NextResponse | null> {
  const identifier = getClientIdentifier(request);
  const { count, exceeded, resetAt } = await rateLimit.check(
    identifier,
    config.limit,
    config.windowSeconds
  );

  const headers = {
    "X-RateLimit-Limit": config.limit.toString(),
    "X-RateLimit-Remaining": Math.max(0, config.limit - count).toString(),
    "X-RateLimit-Reset": resetAt.toISOString(),
  };

  if (exceeded) {
    return NextResponse.json(
      {
        error: "Too many requests",
        message: `Rate limit exceeded. Please try again after ${resetAt.toISOString()}`,
        retryAfter: Math.ceil((resetAt.getTime() - Date.now()) / 1000),
      },
      {
        status: 429,
        headers: {
          ...headers,
          "Retry-After": Math.ceil((resetAt.getTime() - Date.now()) / 1000).toString(),
        },
      }
    );
  }

  return null;
}

/**
 * Higher-order function to wrap API route handlers with rate limiting
 */
export function withRateLimit(
  handler: RouteHandler,
  config: { limit: number; windowSeconds: number } = RATE_LIMIT_CONFIG.API
) {
  return async (request: NextRequest, context?: RouteContext): Promise<NextResponse> => {
    const rateLimitResponse = await rateLimitMiddleware(request, config);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const response = await handler(request, context);

    const identifier = getClientIdentifier(request);
    const { count, resetAt } = await rateLimit.check(
      identifier,
      config.limit,
      config.windowSeconds
    );

    response.headers.set("X-RateLimit-Limit", config.limit.toString());
    response.headers.set("X-RateLimit-Remaining", Math.max(0, config.limit - count).toString());
    response.headers.set("X-RateLimit-Reset", resetAt.toISOString());

    return response;
  };
}

/**
 * Specific rate limiters for different endpoint types
 */
export const rateLimiters = {
  auth: (handler: RouteHandler) => withRateLimit(handler, RATE_LIMIT_CONFIG.AUTH),
  api: (handler: RouteHandler) => withRateLimit(handler, RATE_LIMIT_CONFIG.API),
  public: (handler: RouteHandler) => withRateLimit(handler, RATE_LIMIT_CONFIG.PUBLIC),
  search: (handler: RouteHandler) => withRateLimit(handler, RATE_LIMIT_CONFIG.SEARCH),
  write: (handler: RouteHandler) => withRateLimit(handler, RATE_LIMIT_CONFIG.WRITE),
};
