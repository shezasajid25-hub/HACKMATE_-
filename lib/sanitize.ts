/**
 * XSS Sanitization Utilities
 * Provides functions to sanitize user input and prevent XSS attacks
 */

/**
 * Sanitize HTML string to prevent XSS
 * Removes potentially dangerous tags and attributes
 */
export function sanitizeHtml(dirty: string): string {
  if (!dirty) return "";

  // Remove script tags and their content
  let clean = dirty.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");

  // Remove event handlers
  clean = clean.replace(/on\w+\s*=\s*["'][^"']*["']/gi, "");
  clean = clean.replace(/on\w+\s*=\s*[^\s>]*/gi, "");

  // Remove javascript: protocol
  clean = clean.replace(/javascript:/gi, "");

  // Remove data: protocol (can be used for XSS)
  clean = clean.replace(/data:text\/html/gi, "");

  return clean;
}

/**
 * Sanitize user input for safe display
 * Escapes HTML special characters
 */
export function escapeHtml(text: string): string {
  if (!text) return "";

  const map: Record<string, string> = {
    "&": "&",
    "<": "<",
    ">": ">",
    '"': '"',
    "'": "&#x27;",
    "/": "&#x2F;",
  };

  return text.replace(/[&<>"'/]/g, (char) => map[char]);
}

/**
 * Sanitize URL to prevent javascript: and data: protocols
 */
export function sanitizeUrl(url: string): string {
  if (!url) return "";

  const trimmed = url.trim().toLowerCase();

  // Block dangerous protocols
  if (
    trimmed.startsWith("javascript:") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("vbscript:")
  ) {
    return "";
  }

  return url;
}

/**
 * Validate and sanitize email
 */
export function sanitizeEmail(email: string): string {
  if (!email) return "";

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return "";
  }

  return email.trim().toLowerCase();
}

/**
 * Sanitize filename to prevent path traversal
 */
export function sanitizeFilename(filename: string): string {
  if (!filename) return "";

  // Remove path separators and special characters
  return filename
    .replace(/[\/\\]/g, "")
    .replace(/\.\./g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_");
}

/**
 * Sanitize SQL input (basic - use parameterized queries instead)
 */
export function sanitizeSql(input: string): string {
  if (!input) return "";

  // Escape single quotes
  return input.replace(/'/g, "''");
}

/**
 * Validate and sanitize JSON input
 */
export function sanitizeJson(input: string): unknown {
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
}
