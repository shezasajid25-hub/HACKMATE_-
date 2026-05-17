import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import redis from "@/lib/redis";

export const dynamic = "force-dynamic";

/**
 * Health check endpoint for monitoring
 * Returns status of all critical services
 */
export async function GET() {
  const startTime = Date.now();

  interface HealthCheck {
    status: "healthy" | "degraded" | "unhealthy";
    timestamp?: string;
    services: {
      database: { status: string; latency: number };
      redis: { status: string; latency: number };
      api: { status: string; latency: number };
    };
    uptime: number;
    memory: NodeJS.MemoryUsage;
    version: string;
    responseTime?: string;
  }

  const health: HealthCheck = {
    status: "healthy",
    timestamp: new Date()?.toISOString(),
    services: {
      database: { status: "unknown", latency: 0 },
      redis: { status: "unknown", latency: 0 },
      api: { status: "healthy", latency: 0 },
    },
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0",
  };

  // Check Database
  try {
    const dbStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    health.services.database = {
      status: "healthy",
      latency: Date.now() - dbStart,
    };
  } catch {
    health.status = "unhealthy";
    health.services.database = {
      status: "unhealthy",
      latency: 0,
    };
  }

  // Calculate total latency and response time
  health.services.api.latency = Date.now() - startTime;
  health.responseTime = `${Date.now() - startTime}ms`;

  // Check Redis
  try {
    const redisStart = Date.now();
    await redis?.ping();
    health.services.redis = {
      status: "healthy",
      latency: Date.now() - redisStart,
    };
  } catch {
    // Only degrade if we're not already unhealthy
    if (health.status !== "unhealthy") {
      health.status = "degraded";
    }
    health.services.redis = {
      status: "unhealthy",
      latency: 0,
    };
  }

  // Return appropriate status code
  const statusCode = health?.status === "unhealthy" ? 503 : 200;

  return NextResponse?.json(health, {
    status: statusCode,
    headers: {
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}
