import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { updateEventSchema } from "@/lib/validations/event";
import { formatErrorResponse, successResponse, NotFoundError } from "@/lib/api-error";
import { eventCache } from "@/lib/redis";
import { rateLimiters } from "@/lib/rate-limit";

/**
 * GET /api/events/[eventId]
 * Get a specific event's details
 *
 * @param eventId - Event ID
 * @returns Event details
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.api(async (request: NextRequest, context: { params?: unknown }) => {
    try {
      await requireAuth();
      const params = context?.params;
      const resolvedParams =
        params && typeof (params as { then?: () => void }).then === "function"
          ? await params
          : (params ?? {});
      const { eventId } = resolvedParams as { eventId?: string };
      if (!eventId) {
        return formatErrorResponse(new Error("Missing eventId"));
      }

      // Try to get from cache
      const cachedEvent = await eventCache.get(eventId);
      if (cachedEvent) {
        return successResponse(cachedEvent);
      }

      const event = await prisma.event.findUnique({
        where: { id: eventId },
        include: {
          _count: {
            select: {
              registrations: true,
              teams: true,
            },
          },
        },
      });

      if (!event) {
        throw new NotFoundError("Event not found");
      }

      // Cache the event
      await eventCache.set(eventId, event);

      return successResponse(event);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}

/**
 * PATCH /api/events/[eventId]
 * Update an event
 *
 * @param eventId - Event ID
 * @body Event fields to update
 * @returns Updated event
 */
export async function PATCH(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.write(async (request: NextRequest, context: { params?: unknown }) => {
    try {
      await requireAuth();
      const params = context?.params;
      const resolvedParams =
        params && typeof (params as { then?: () => void }).then === "function"
          ? await params
          : (params ?? {});
      const { eventId } = resolvedParams as { eventId?: string };
      if (!eventId) {
        return formatErrorResponse(new Error("Missing eventId"));
      }

      const body = await request.json();
      const validatedData = updateEventSchema.parse(body);

      // Convert date strings to Date objects if present
      const updateData: Prisma.EventUpdateInput = { ...validatedData };
      if (validatedData.startDate) {
        updateData.startDate = new Date(validatedData.startDate);
      }
      if (validatedData.endDate) {
        updateData.endDate = new Date(validatedData.endDate);
      }
      if (validatedData.registrationDeadline) {
        updateData.registrationDeadline = new Date(validatedData.registrationDeadline);
      }

      const event = await prisma.event.update({
        where: { id: eventId },
        data: updateData,
      });

      // Invalidate cache for this event and all events lists
      await eventCache.invalidate(eventId);
      await eventCache.invalidateAll();

      return successResponse(event);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}

/**
 * DELETE /api/events/[eventId]
 * Delete an event
 *
 * @param eventId - Event ID
 * @returns Success message
 */
export async function DELETE(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.write(async (request: NextRequest, context: { params?: unknown }) => {
    try {
      await requireAuth();
      const params = context?.params;
      const resolvedParams =
        params && typeof (params as { then?: () => void }).then === "function"
          ? await params
          : (params ?? {});
      const { eventId } = resolvedParams as { eventId?: string };
      if (!eventId) {
        return formatErrorResponse(new Error("Missing eventId"));
      }

      await prisma.event.delete({
        where: { id: eventId },
      });

      // Invalidate cache for this event and all events lists
      await eventCache.invalidate(eventId);
      await eventCache.invalidateAll();

      return successResponse({ message: "Event deleted successfully" });
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}
