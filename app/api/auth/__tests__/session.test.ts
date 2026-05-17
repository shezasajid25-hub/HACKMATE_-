import { NextRequest } from "next/server";
import { GET } from "../session/route";
import { getSession } from "@/lib/auth-helpers";
import "@jest/globals";
import { jest, describe, beforeEach, it, expect } from "@jest/globals";

// Mock the auth helpers
jest.mock("@/lib/auth-helpers");

describe("GET /api/auth/session", () => {
  const mockGetSession = getSession as jest.MockedFunction<typeof getSession>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return null session when user is not authenticated", async () => {
    mockGetSession.mockResolvedValue(null);

    // Create a minimal mock request
    const mockRequest = {} as NextRequest;
    const response = await GET(mockRequest);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.data).toEqual({
      session: null,
      user: null,
    });
  });

  it("should return session data when user is authenticated", async () => {
    const mockSession = {
      access_token: "mock-access-token",
      refresh_token: "mock-refresh-token",
      expires_at: 1234567890,
      expires_in: 3600,
      token_type: "bearer" as const,
      user: {
        id: "user-123",
        email: "test@example.com",
        user_metadata: {
          name: "Test User",
        },
        app_metadata: {},
        aud: "authenticated" as const,
        created_at: "2024-01-01T00:00:00Z",
      },
    };

    mockGetSession.mockResolvedValue(mockSession);

    // Create a minimal mock request
    const mockRequest = {} as NextRequest;
    const response = await GET(mockRequest);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.data.session).toEqual({
      access_token: mockSession.access_token,
      expires_at: mockSession.expires_at,
    });
    expect(json.data.user).toEqual({
      id: mockSession.user.id,
      email: mockSession.user.email,
      user_metadata: mockSession.user.user_metadata,
    });
  });

  it("should handle errors gracefully", async () => {
    // Suppress expected console.error
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();

    mockGetSession.mockRejectedValue(new Error("Database connection failed"));

    // Create a minimal mock request
    const mockRequest = {} as NextRequest;
    const response = await GET(mockRequest);
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.error).toBeDefined();
    expect(json.error.code).toBe("INTERNAL_SERVER_ERROR");

    consoleErrorSpy.mockRestore();
  });
});
