import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { createEventSchema, getEventsQuerySchema } from "@/lib/validations/event";
import { formatErrorResponse, successResponse, paginatedResponse } from "@/lib/api-error";
import { eventCache } from "@/lib/redis";
import { rateLimiters } from "@/lib/rate-limit";

/**
 * GET /api/events
 * Get a list of events with optional filtering and pagination
 *
 * @query page - Page number (default: 1)
 * @query limit - Items per page (default: 20, max: 100)
 * @query search - Search by title or description
 * @query status - Filter by event status
 * @query city - Filter by city
 * @query isVirtual - Filter virtual/in-person events
 * @query tags - Filter by tags (comma-separated)
 * @query startDate - Filter events starting after this date
 * @query endDate - Filter events ending before this date
 * @query latitude, longitude, radius - Filter by location (radius in km)
 *
 * @returns Paginated list of events
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.api(async (request: NextRequest, _context: { params?: unknown }) => {
    try {
      // Public endpoint - no auth required for viewing events
      // await requireAuth();

      const { searchParams } = new URL(request.url);
      const query = getEventsQuerySchema.parse(Object.fromEntries(searchParams));

      const page = query.page || 1;
      const limit = Math.min(query.limit || 20, 100);
      const skip = (page - 1) * limit;

      // Create cache key from query parameters
      const cacheKey = JSON.stringify({ page, limit, ...query });

      // Try to get from cache
      const cachedData = await eventCache.getList(cacheKey);
      if (cachedData) {
        const cached = cachedData as unknown[];
        return successResponse({ data: cached });
      }

      // Build where clause
      const where: Prisma.EventWhereInput = {};

      if (query.search) {
        where.OR = [
          { title: { contains: query.search, mode: "insensitive" } },
          { description: { contains: query.search, mode: "insensitive" } },
        ];
      }

      if (query.status) {
        where.status = query.status;
      }

      if (query.city) {
        where.city = { contains: query.city, mode: "insensitive" };
      }

      if (query.isVirtual !== undefined) {
        where.isVirtual = query.isVirtual;
      }

      if (query.tags) {
        const tags = query.tags.split(",").map((t) => t.trim());
        where.tags = { hasSome: tags };
      }

      if (query.startDate) {
        where.startDate = { gte: new Date(query.startDate) };
      }

      if (query.endDate) {
        where.endDate = { lte: new Date(query.endDate) };
      }

      // Location-based filtering (simplified - would need PostGIS for accurate distance)
      if (query.latitude && query.longitude && query.radius) {
        const latRange = query.radius / 111; // Rough km to degrees conversion
        const lonRange = query.radius / (111 * Math.cos((query.latitude * Math.PI) / 180));

        where.latitude = {
          gte: query.latitude - latRange,
          lte: query.latitude + latRange,
        };
        where.longitude = {
          gte: query.longitude - lonRange,
          lte: query.longitude + lonRange,
        };
      }

      // Get total count
      const total = await prisma.event.count({ where });

      // Get events
      const events = await prisma.event.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          description: true,
          shortDesc: true,
          organizerName: true,
          website: true,
          isVirtual: true,
          venue: true,
          address: true,
          city: true,
          country: true,
          latitude: true,
          longitude: true,
          startDate: true,
          endDate: true,
          registrationDeadline: true,
          maxTeamSize: true,
          minTeamSize: true,
          maxParticipants: true,
          prizePool: true,
          tags: true,
          status: true,
          createdAt: true,
          _count: {
            select: {
              registrations: true,
              teams: true,
            },
          },
        },
        orderBy: {
          startDate: "asc",
        },
      });

      // Cache the results
      await eventCache.setList(cacheKey, events);

      return paginatedResponse(events, page, limit, total);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}

/**
 * POST /api/events
 * Create a new event
 *
 * @body Event data
 * @returns Created event
 */
export async function POST(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.write(async (request: NextRequest, _context: { params?: unknown }) => {
    try {
      await requireAuth();

      const body = await request.json();
      const validatedData = createEventSchema.parse(body);

      const event = await prisma.event.create({
        data: {
          ...validatedData,
          startDate: new Date(validatedData.startDate),
          endDate: new Date(validatedData.endDate),
          registrationDeadline: validatedData.registrationDeadline
            ? new Date(validatedData.registrationDeadline)
            : undefined,
        },
        select: {
          id: true,
          title: true,
          description: true,
          shortDesc: true,
          organizerName: true,
          organizerEmail: true,
          website: true,
          isVirtual: true,
          venue: true,
          address: true,
          city: true,
          country: true,
          latitude: true,
          longitude: true,
          startDate: true,
          endDate: true,
          registrationDeadline: true,
          maxTeamSize: true,
          minTeamSize: true,
          maxParticipants: true,
          prizePool: true,
          tags: true,
          status: true,
          createdAt: true,
        },
      });

      // Invalidate events list cache when new event is created
      await eventCache.invalidateAll();

      return successResponse(event, 201);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}
