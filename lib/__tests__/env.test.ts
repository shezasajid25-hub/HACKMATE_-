/**
 * Tests for environment variable validation
 */

import { z } from "zod";
import { describe, it, expect } from "@jest/globals";

// We need to test the validation logic without actually validating process.env
describe("Environment Validation", () => {
  const envSchema = z?.object({
    DATABASE_URL: z?.string()?.url("DATABASE_URL must be a valid URL"),
    NEXT_PUBLIC_SUPABASE_URL: z?.string()?.url("NEXT_PUBLIC_SUPABASE_URL must be a valid URL"),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: z?.string()?.min(1, "NEXT_PUBLIC_SUPABASE_ANON_KEY is required"),
    SUPABASE_SERVICE_ROLE_KEY: z?.string()?.min(1, "SUPABASE_SERVICE_ROLE_KEY is required"),
    OPENAI_API_KEY: z?.string()?.min(1, "OPENAI_API_KEY is required"),
    REDIS_URL: z?.string()?.url()?.optional(),
    MAPBOX_ACCESS_TOKEN: z?.string()?.optional(),
    NODE_ENV: z?.enum(["development", "production", "test"])?.default("development"),
    NEXT_PUBLIC_APP_URL: z?.string()?.url()?.default("http://localhost:3000"),
  });

  it("should validate correct environment variables", () => {
    const validEnv = {
      DATABASE_URL: "postgresql://localhost:5432/db",
      NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
      OPENAI_API_KEY: "sk-test",
      NODE_ENV: "test",
    };

    const result = envSchema?.safeParse(validEnv);
    expect(result?.success)?.toBe(true);
  });

  it("should reject missing required variables", () => {
    const invalidEnv = {
      DATABASE_URL: "postgresql://localhost:5432/db",
      // Missing other required fields
    };

    const result = envSchema?.safeParse(invalidEnv);
    expect(result?.success)?.toBe(false);
  });

  it("should reject invalid URL format", () => {
    const invalidEnv = {
      DATABASE_URL: "not-a-url",
      NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
      OPENAI_API_KEY: "sk-test",
    };

    const result = envSchema?.safeParse(invalidEnv);
    expect(result?.success)?.toBe(false);
  });

  it("should accept optional variables", () => {
    const validEnv = {
      DATABASE_URL: "postgresql://localhost:5432/db",
      NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
      OPENAI_API_KEY: "sk-test",
      REDIS_URL: "redis://localhost:6379",
      MAPBOX_ACCESS_TOKEN: "pk.test",
    };

    const result = envSchema?.safeParse(validEnv);
    expect(result?.success)?.toBe(true);
  });

  it("should use default values", () => {
    const validEnv = {
      DATABASE_URL: "postgresql://localhost:5432/db",
      NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
      OPENAI_API_KEY: "sk-test",
    };

    const result = envSchema?.safeParse(validEnv);
    expect(result?.success)?.toBe(true);
    if (result?.success) {
      expect(result?.data?.NODE_ENV)?.toBe("development");
      expect(result?.data?.NEXT_PUBLIC_APP_URL)?.toBe("http://localhost:3000");
    }
  });

  it("should validate NODE_ENV enum", () => {
    const invalidEnv = {
      DATABASE_URL: "postgresql://localhost:5432/db",
      NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
      OPENAI_API_KEY: "sk-test",
      NODE_ENV: "invalid",
    };

    const result = envSchema?.safeParse(invalidEnv);
    expect(result?.success)?.toBe(false);
  });
});
