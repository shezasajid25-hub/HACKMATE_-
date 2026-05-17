/**
 * Tests for health check endpoint
 */
import { GET } from "../route";
import "@testing-library/jest-dom";

// Mock Prisma
jest.mock("@/lib/prisma", () => ({
  prisma: {
    $queryRaw: jest.fn(),
  },
}));

// Mock Redis
jest.mock("@/lib/redis", () => ({
  __esModule: true,
  default: {
    ping: jest.fn().mockResolvedValue("PONG"),
  },
}));

describe("Health Check API", () => {
  let mockPrisma: { $queryRaw: jest.Mock };

  beforeEach(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { prisma } = require("@/lib/prisma");
    mockPrisma = prisma as { $queryRaw: jest.Mock };
    jest.clearAllMocks();
  });

  it("should return healthy status when database is accessible", async () => {
    mockPrisma.$queryRaw.mockResolvedValue([{ 1: 1 }]);

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.status).toBe("healthy");
    expect(data.services.database.status).toBe("healthy");
    expect(data.services.api.status).toBe("healthy");
  });

  it("should return degraded status when database is not accessible", async () => {
    mockPrisma.$queryRaw.mockRejectedValue(new Error("Database connection failed"));

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(503);
    expect(data.status).toBe("unhealthy");
    expect(data.services.database.status).toBe("unhealthy");
  });

  it("should include timestamp and uptime", async () => {
    mockPrisma.$queryRaw.mockResolvedValue([{ 1: 1 }]);

    const response = await GET();
    const data = await response.json();

    expect(data.timestamp).toBeDefined();
    expect(data.uptime).toBeDefined();
    expect(typeof data.uptime).toBe("number");
  });

  it("should include response time", async () => {
    mockPrisma.$queryRaw.mockResolvedValue([{ 1: 1 }]);

    const response = await GET();
    const data = await response.json();

    expect(data.responseTime).toBeDefined();
    expect(data.responseTime).toMatch(/\d+ms/);
  });

  it("should include version", async () => {
    mockPrisma.$queryRaw.mockResolvedValue([{ 1: 1 }]);

    const response = await GET();
    const data = await response.json();

    expect(data.version).toBeDefined();
  });
});
