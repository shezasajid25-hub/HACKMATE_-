/**
 * Tests for XSS sanitization utilities
 */

import {
  sanitizeHtml,
  escapeHtml,
  sanitizeUrl,
  sanitizeEmail,
  sanitizeFilename,
  sanitizeSql,
  sanitizeJson,
} from "../sanitize";
import { describe, it, expect } from "@jest/globals";

describe("Sanitization Utilities", () => {
  describe("sanitizeHtml", () => {
    it("should remove script tags", () => {
      const dirty = '<div>Hello <script>alert("XSS")</script> World</div>';
      const clean = sanitizeHtml(dirty);
      expect(clean)?.not?.toContain("<script>");
      expect(clean)?.toContain("Hello");
      expect(clean)?.toContain("World");
    });

    it("should remove event handlers", () => {
      const dirty = "<div onClick=\"alert('XSS')\">Click me</div>";
      const clean = sanitizeHtml(dirty);
      expect(clean)?.not?.toContain("onclick");
    });

    it("should remove javascript: protocol", () => {
      const dirty = "<a href=\"javascript:alert('XSS')\">Link</a>";
      const clean = sanitizeHtml(dirty);
      expect(clean)?.not?.toContain("javascript:");
    });

    it("should remove data:text/html protocol", () => {
      const dirty = "<img src=\"data:text/html,<script>alert('XSS')</script>\">";
      const clean = sanitizeHtml(dirty);
      expect(clean)?.not?.toContain("data:text/html");
    });

    it("should handle empty string", () => {
      expect(sanitizeHtml(""))?.toBe("");
    });
  });

  describe("escapeHtml", () => {
    it("should escape HTML special characters", () => {
      const text = '<script>alert("XSS")</script>';
      const escaped = escapeHtml(text);
      expect(escaped)?.toBe('<script>alert("XSS")<&#x2F;script>');
    });

    it("should escape ampersands", () => {
      expect(escapeHtml("Tom & Jerry"))?.toBe("Tom & Jerry");
    });

    it("should escape quotes", () => {
      expect(escapeHtml('It\'s a "test"'))?.toBe('It&#x27;s a "test"');
    });

    it("should handle empty string", () => {
      expect(escapeHtml(""))?.toBe("");
    });
  });

  describe("sanitizeUrl", () => {
    it("should allow safe URLs", () => {
      const url = "https://example.com/page";
      expect(sanitizeUrl(url))?.toBe(url);
    });

    it("should block javascript: protocol", () => {
      const url = 'javascript:alert("XSS")';
      expect(sanitizeUrl(url))?.toBe("");
    });

    it("should block data: protocol", () => {
      const url = 'data:text/html,<script>alert("XSS")</script>';
      expect(sanitizeUrl(url))?.toBe("");
    });

    it("should block vbscript: protocol", () => {
      const url = 'vbscript:msgbox("XSS")';
      expect(sanitizeUrl(url))?.toBe("");
    });

    it("should handle empty string", () => {
      expect(sanitizeUrl(""))?.toBe("");
    });
  });

  describe("sanitizeEmail", () => {
    it("should accept valid email", () => {
      const email = "user@example.com";
      expect(sanitizeEmail(email))?.toBe(email);
    });

    it("should normalize email to lowercase", () => {
      expect(sanitizeEmail("User@Example.COM"))?.toBe("user@example.com");
    });

    it("should reject invalid email", () => {
      expect(sanitizeEmail("not-an-email"))?.toBe("");
      expect(sanitizeEmail("missing@domain"))?.toBe("");
      expect(sanitizeEmail("@example.com"))?.toBe("");
    });

    it("should handle empty string", () => {
      expect(sanitizeEmail(""))?.toBe("");
    });
  });

  describe("sanitizeFilename", () => {
    it("should allow safe filenames", () => {
      expect(sanitizeFilename("document.pdf"))?.toBe("document.pdf");
      expect(sanitizeFilename("my-file_2024.txt"))?.toBe("my-file_2024.txt");
    });

    it("should remove path separators", () => {
      expect(sanitizeFilename("../../../etc/passwd"))?.toBe("etcpasswd");
      expect(sanitizeFilename("folder/file.txt"))?.toBe("folderfile.txt");
    });

    it("should replace special characters", () => {
      expect(sanitizeFilename("file name!@#$.txt"))?.toBe("file_name____.txt");
    });

    it("should handle empty string", () => {
      expect(sanitizeFilename(""))?.toBe("");
    });
  });

  describe("sanitizeSql", () => {
    it("should escape single quotes", () => {
      const input = "O'Reilly";
      expect(sanitizeSql(input))?.toBe("O''Reilly");
    });

    it("should handle multiple quotes", () => {
      const input = "It's a 'test'";
      expect(sanitizeSql(input))?.toBe("It''s a ''test''");
    });

    it("should handle empty string", () => {
      expect(sanitizeSql(""))?.toBe("");
    });
  });

  describe("sanitizeJson", () => {
    it("should parse valid JSON", () => {
      const json = '{"name": "John", "age": 30}';
      const result = sanitizeJson(json);
      expect(result)?.toEqual({ name: "John", age: 30 });
    });

    it("should return null for invalid JSON", () => {
      expect(sanitizeJson("not json"))?.toBeNull();
      expect(sanitizeJson("{invalid}"))?.toBeNull();
    });

    it("should handle empty string", () => {
      expect(sanitizeJson(""))?.toBeNull();
    });
  });
});
