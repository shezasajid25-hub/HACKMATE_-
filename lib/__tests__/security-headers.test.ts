/**
 * Tests for security headers utilities
 */

import {
  getSecurityHeaders,
  getCorsHeaders,
  getRateLimitHeaders,
  handleCorsPreflightRequest,
} from "../security-headers";
import { describe, it, expect } from "@jest/globals";

describe("Security Headers", () => {
  describe("getSecurityHeaders", () => {
    it("should return security headers object", () => {
      const headers = getSecurityHeaders();
      expect(headers)?.toBeDefined();
      expect(typeof headers)?.toBe("object");
    });

    it("should include X-Frame-Options", () => {
      const headers = getSecurityHeaders();
      expect(headers?.["X-Frame-Options"])?.toBe("DENY");
    });

    it("should include X-Content-Type-Options", () => {
      const headers = getSecurityHeaders();
      expect(headers?.["X-Content-Type-Options"])?.toBe("nosniff");
    });

    it("should include X-XSS-Protection", () => {
      const headers = getSecurityHeaders();
      expect(headers?.["X-XSS-Protection"])?.toBe("1; mode=block");
    });

    it("should include Referrer-Policy", () => {
      const headers = getSecurityHeaders();
      expect(headers?.["Referrer-Policy"])?.toBe("strict-origin-when-cross-origin");
    });

    it("should include Content-Security-Policy", () => {
      const headers = getSecurityHeaders();
      expect(headers?.["Content-Security-Policy"])?.toBeDefined();
      expect(headers?.["Content-Security-Policy"])?.toContain("default-src 'self'");
    });

    it("should include Permissions-Policy", () => {
      const headers = getSecurityHeaders();
      expect(headers?.["Permissions-Policy"])?.toBeDefined();
      expect(headers?.["Permissions-Policy"])?.toContain("camera=()");
    });

    it("should include Strict-Transport-Security", () => {
      const headers = getSecurityHeaders();
      expect(headers?.["Strict-Transport-Security"])?.toBeDefined();
      expect(headers?.["Strict-Transport-Security"])?.toContain("max-age=31536000");
    });
  });

  describe("getCorsHeaders", () => {
    it("should return default CORS headers", () => {
      const headers = getCorsHeaders();
      expect(headers?.["Access-Control-Allow-Origin"])?.toBe("*");
      expect(headers?.["Access-Control-Allow-Methods"])?.toContain("GET");
      expect(headers?.["Access-Control-Allow-Methods"])?.toContain("POST");
    });

    it("should accept custom origin", () => {
      const headers = getCorsHeaders({ origin: "https://example.com" });
      expect(headers?.["Access-Control-Allow-Origin"])?.toBe("https://example.com");
    });

    it("should accept custom methods", () => {
      const headers = getCorsHeaders({ methods: ["GET", "POST"] });
      expect(headers?.["Access-Control-Allow-Methods"])?.toBe("GET, POST");
    });

    it("should accept custom allowed headers", () => {
      const headers = getCorsHeaders({ allowedHeaders: ["Content-Type"] });
      expect(headers?.["Access-Control-Allow-Headers"])?.toBe("Content-Type");
    });

    it("should set credentials flag", () => {
      const headers = getCorsHeaders({ credentials: false });
      expect(headers?.["Access-Control-Allow-Credentials"])?.toBe("false");
    });

    it("should set max age", () => {
      const headers = getCorsHeaders({ maxAge: 3600 });
      expect(headers?.["Access-Control-Max-Age"])?.toBe("3600");
    });
  });

  describe("getRateLimitHeaders", () => {
    it("should return rate limit headers", () => {
      const headers = getRateLimitHeaders(100, 50, 1234567890);
      expect(headers?.["X-RateLimit-Limit"])?.toBe("100");
      expect(headers?.["X-RateLimit-Remaining"])?.toBe("50");
      expect(headers?.["X-RateLimit-Reset"])?.toBe("1234567890");
    });

    it("should handle zero remaining", () => {
      const headers = getRateLimitHeaders(100, 0, 1234567890);
      expect(headers?.["X-RateLimit-Remaining"])?.toBe("0");
    });
  });

  describe("handleCorsPreflightRequest", () => {
    it("should return response for OPTIONS request", () => {
      const request = new Request("https://example.com/api", {
        method: "OPTIONS",
      });
      const response = handleCorsPreflightRequest(request);
      expect(response)?.not?.toBeNull();
      expect(response?.status)?.toBe(204);
    });

    it("should return null for non-OPTIONS request", () => {
      const request = new Request("https://example.com/api", {
        method: "GET",
      });
      const response = handleCorsPreflightRequest(request);
      expect(response)?.toBeNull();
    });

    it("should include CORS headers in OPTIONS response", () => {
      const request = new Request("https://example.com/api", {
        method: "OPTIONS",
      });
      const response = handleCorsPreflightRequest(request);
      expect(response?.headers?.get("Access-Control-Allow-Origin"))?.toBeDefined();
    });
  });
});
