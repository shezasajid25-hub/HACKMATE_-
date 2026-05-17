/**
 * Tests for authentication helper functions
 */

import { getCurrentUser, getSession, requireAuth, requireOwnership } from "../auth-helpers";
import { UnauthorizedError } from "../api-error";
import { jest, describe, beforeEach, afterEach, it, expect } from "@jest/globals";

import { createClient } from "@/lib/supabase/server";

// Mock Supabase
jest.mock("@/lib/supabase/server", () => ({
  createClient: jest.fn(),
}));

describe("Authentication Helpers", () => {
  let mockSupabase: unknown;

  beforeEach(() => {
    mockSupabase = {
      auth: {
        getUser: jest.fn(),
        getSession: jest.fn(),
      },
    };
    createClient.mockResolvedValue(mockSupabase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getCurrentUser", () => {
    it("should return user when authenticated", async () => {
      const mockUser = { id: "user-123", email: "test@example.com" };
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const user = await getCurrentUser();
      expect(user).toEqual(mockUser);
    });

    it("should throw UnauthorizedError when not authenticated", async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      await expect(getCurrentUser()).rejects.toThrow(UnauthorizedError);
    });

    it("should throw UnauthorizedError on auth error", async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: new Error("Auth error"),
      });

      await expect(getCurrentUser()).rejects.toThrow(UnauthorizedError);
    });
  });

  describe("getSession", () => {
    it("should return session when exists", async () => {
      const mockSession = { access_token: "token-123", user: { id: "user-123" } };
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { id: "user-123" } },
        error: null,
      });
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: mockSession },
      });

      const session = await getSession();
      expect(session).toEqual(mockSession);
    });

    it("should return null when no session", async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const session = await getSession();
      expect(session).toBeNull();
    });
  });

  describe("requireAuth", () => {
    it("should return user ID when authenticated", async () => {
      const mockUser = { id: "user-123", email: "test@example.com" };
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const userId = await requireAuth();
      expect(userId).toBe("user-123");
    });

    it("should throw UnauthorizedError when not authenticated", async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      await expect(requireAuth()).rejects.toThrow(UnauthorizedError);
    });
  });

  describe("requireOwnership", () => {
    it("should return user ID when user owns resource", async () => {
      const mockUser = { id: "user-123", email: "test@example.com" };
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const userId = await requireOwnership("user-123");
      expect(userId).toBe("user-123");
    });

    it("should throw UnauthorizedError when user does not own resource", async () => {
      const mockUser = { id: "user-123", email: "test@example.com" };
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      await expect(requireOwnership("user-456")).rejects.toThrow(UnauthorizedError);
    });

    it("should throw UnauthorizedError when not authenticated", async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      await expect(requireOwnership("user-123")).rejects.toThrow(UnauthorizedError);
    });
  });
});
