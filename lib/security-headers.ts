/**
 * Security Headers Configuration
 * Implements security best practices for HTTP headers
 */

export interface SecurityHeaders {
  [key: string]: string;
}

/**
 * Get security headers for API responses
 */
export function getSecurityHeaders(): SecurityHeaders {
  return {
    // Prevent clickjacking
    "X-Frame-Options": "DENY",
    // Prevent MIME type sniffing
    "X-Content-Type-Options": "nosniff",

    // Enable XSS protection
    "X-XSS-Protection": "1; mode=block",

    // Referrer policy
    "Referrer-Policy": "strict-origin-when-cross-origin",

    // Content Security Policy
    "Content-Security-Policy": [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https: blob:",
      "connect-src 'self' https://api.mapbox.com https://*.supabase.co wss://*.supabase.co",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),

    // Permissions Policy (formerly Feature Policy)
    "Permissions-Policy": ["camera=()", "microphone=()", "geolocation=(self)", "payment=()"].join(
      ", "
    ),

    // Strict Transport Security (HSTS)
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  };
}

/**
 * Apply security headers to a Response
 */
export function applySecurityHeaders(response: Response): Response {
  const headers = getSecurityHeaders();

  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  return response;
}

/**
 * Create a Response with security headers
 */
export function createSecureResponse(body: unknown, init?: ResponseInit): Response {
  const response = new Response(typeof body === "string" ? body : JSON.stringify(body), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...getSecurityHeaders(),
      ...init?.headers,
    },
  });

  return response;
}

/**
 * CORS configuration for API routes
 */
export interface CorsOptions {
  origin?: string | string[];
  methods?: string[];
  allowedHeaders?: string[];
  exposedHeaders?: string[];
  credentials?: boolean;
  maxAge?: number;
}

/**
 * Get CORS headers
 */
export function getCorsHeaders(options: CorsOptions = {}): SecurityHeaders {
  const {
    origin = "*",
    methods = ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders = ["Content-Type", "Authorization", "X-CSRF-Token"],
    exposedHeaders = [],
    credentials = true,
    maxAge = 86400,
  } = options;

  return {
    "Access-Control-Allow-Origin": Array.isArray(origin) ? origin[0] : origin,
    "Access-Control-Allow-Methods": methods.join(", "),
    "Access-Control-Allow-Headers": allowedHeaders.join(", "),
    "Access-Control-Expose-Headers": exposedHeaders.join(", "),
    "Access-Control-Allow-Credentials": credentials.toString(),
    "Access-Control-Max-Age": maxAge.toString(),
  };
}

/**
 * Handle CORS preflight requests
 */
export function handleCorsPreflightRequest(
  request: Request,
  options: CorsOptions = {}
): Response | null {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: getCorsHeaders(options),
    });
  }

  return null;
}

/**
 * Rate limiting headers
 */
export function getRateLimitHeaders(
  limit: number,
  remaining: number,
  reset: number
): SecurityHeaders {
  return {
    "X-RateLimit-Limit": limit.toString(),
    "X-RateLimit-Remaining": remaining.toString(),
    "X-RateLimit-Reset": reset.toString(),
  };
}
