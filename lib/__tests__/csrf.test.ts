/**
 * Tests for CSRF protection utilities
 */

import { generateCsrfToken } from "../csrf";
import { describe, it, expect } from "@jest/globals";

describe("CSRF Protection", () => {
  describe("generateCsrfToken", () => {
    it("should generate a token", () => {
      const token = generateCsrfToken();
      expect(token)?.toBeDefined();
      expect(typeof token)?.toBe("string");
      expect(token?.length)?.toBeGreaterThan(0);
    });

    it("should generate unique tokens", () => {
      const token1 = generateCsrfToken();
      const token2 = generateCsrfToken();
      expect(token1)?.not?.toBe(token2);
    });

    it("should generate hex string", () => {
      const token = generateCsrfToken();
      expect(token)?.toMatch(/^[0-9a-f]+$/);
    });

    it("should generate 64 character token", () => {
      const token = generateCsrfToken();
      expect(token?.length)?.toBe(64); // 32 bytes = 64 hex chars
    });
  });
});
