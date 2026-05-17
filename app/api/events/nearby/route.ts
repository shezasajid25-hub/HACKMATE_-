import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { formatErrorResponse, successResponse, BadRequestError } from "@/lib/api-error";
import { getBoundingBox, sortByDistance } from "@/lib/geolocation";
import { z } from "zod";

/**
 * Query schema for nearby events
 */
const nearbyEventsQuerySchema = z.object({
  latitude: z
    .string()
    .regex(/^-?\d+\.?\d*$/)
    .transform(Number),
  longitude: z
    .string()
    .regex(/^-?\d+\.?\d*$/)
    .transform(Number),
  radius: z.string().regex(/^\d+$/).transform(Number).optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  status: z.enum(["UPCOMING", "ONGOING", "COMPLETED", "CANCELLED"]).optional(),
  tags: z.string().optional(), // comma-separated
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

/**
 * GET /api/events/nearby
 * Get events near a specific location
 *
 * @query latitude - User's latitude (required)
 * @query longitude - User's longitude (required)
 * @query radius - Search radius in km (default: 50)
 * @query page - Page number (default: 1)
 * @query limit - Items per page (default: 20, max: 100)
 * @query status - Filter by event status
 * @query tags - Filter by tags (comma-separated)
 * @query startDate - Filter events starting after this date
 * @query endDate - Filter events ending before this date
 *
 * @returns List of nearby events sorted by distance
 */
export async function GET(request: NextRequest) {
  try {
    await requireAuth();

    const { searchParams } = new URL(request.url);
    const query = nearbyEventsQuerySchema.parse(Object.fromEntries(searchParams));

    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    const radius = query.radius || 50; // Default 50km
    const skip = (page - 1) * limit;

    // Validate coordinates
    if (query.latitude < -90 || query.latitude > 90) {
      throw new BadRequestError("Invalid latitude. Must be between -90 and 90");
    }
    if (query.longitude < -180 || query.longitude > 180) {
      throw new BadRequestError("Invalid longitude. Must be between -180 and 180");
    }

    // Get bounding box for efficient database query
    const bbox = getBoundingBox(query.latitude, query.longitude, radius);

    // Build where clause
    const where: Prisma.EventWhereInput = {
      // Filter by bounding box (rough filter)
      latitude: {
        gte: bbox.minLat,
        lte: bbox.maxLat,
      },
      longitude: {
        gte: bbox.minLon,
        lte: bbox.maxLon,
      },
      // Exclude virtual events from location-based search
      isVirtual: false,
    };

    if (query.status) {
      where.status = query.status;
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

    // Get events within bounding box
    const events = await prisma.event.findMany({
      where,
      select: {
        id: true,
        title: true,
        description: true,
        shortDesc: true,
        organizerName: true,
        website: true,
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
    });

    // Sort by actual distance and filter by exact radius
    const eventsWithDistance = sortByDistance(events, query.latitude, query.longitude).filter(
      (event) => event.distance !== null && event.distance <= radius
    );

    // Apply pagination after distance filtering
    const total = eventsWithDistance.length;
    const paginatedEvents = eventsWithDistance.slice(skip, skip + limit);

    return successResponse({
      data: paginatedEvents,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      meta: {
        searchCenter: {
          latitude: query.latitude,
          longitude: query.longitude,
        },
        searchRadius: radius,
      },
    });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
