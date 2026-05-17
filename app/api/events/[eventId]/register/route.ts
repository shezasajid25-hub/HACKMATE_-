import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import {
  formatErrorResponse,
  successResponse,
  BadRequestError,
  NotFoundError,
} from "@/lib/api-error";

/**
 * POST /api/events/[eventId]/register
 * Register for an event with capacity checking
 *
 * @param eventId - Event ID
 * @returns Registration confirmation
 */
export async function POST(request: NextRequest, context: { params?: unknown }) {
  const params = context?.params;
  const resolvedParams =
    params && typeof (params as { then?: () => void }).then === "function"
      ? await params
      : (params ?? {});
  const { eventId } = resolvedParams as { eventId?: string };
  if (!eventId) return formatErrorResponse(new Error("Missing eventId"));
  try {
    const userId = await requireAuth();

    // Get event with registration count
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        _count: {
          select: {
            registrations: {
              where: {
                status: {
                  in: ["REGISTERED", "WAITLISTED"],
                },
              },
            },
          },
        },
      },
    });

    if (!event) {
      throw new NotFoundError("Event not found");
    }

    // Check if registration deadline has passed
    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      throw new BadRequestError("Registration deadline has passed");
    }

    // Check if event has already ended
    if (new Date() > event.endDate) {
      throw new BadRequestError("Event has already ended");
    }

    // Check if user is already registered
    const existingRegistration = await prisma.eventRegistration.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId: eventId,
        },
      },
    });

    if (existingRegistration) {
      if (existingRegistration.status === "CANCELLED") {
        // Reactivate cancelled registration
        const updatedRegistration = await prisma.eventRegistration.update({
          where: { id: existingRegistration.id },
          data: {
            status:
              event.maxParticipants && event._count.registrations >= event.maxParticipants
                ? "WAITLISTED"
                : "REGISTERED",
            registeredAt: new Date(),
          },
          include: {
            event: {
              select: {
                id: true,
                title: true,
                startDate: true,
                endDate: true,
              },
            },
          },
        });

        return successResponse(updatedRegistration);
      }

      throw new BadRequestError("You are already registered for this event");
    }

    // Determine registration status based on capacity
    let registrationStatus: "REGISTERED" | "WAITLISTED" = "REGISTERED";

    if (event.maxParticipants && event._count.registrations >= event.maxParticipants) {
      registrationStatus = "WAITLISTED";
    }

    // Create registration
    const registration = await prisma.eventRegistration.create({
      data: {
        userId,
        eventId: eventId,
        status: registrationStatus,
      },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            startDate: true,
            endDate: true,
            venue: true,
            city: true,
            isVirtual: true,
          },
        },
      },
    });

    // Create notification for successful registration
    await prisma.notification.create({
      data: {
        userId,
        type: "EVENT_REMINDER",
        title:
          registrationStatus === "REGISTERED"
            ? "Event Registration Confirmed"
            : "Added to Event Waitlist",
        message:
          registrationStatus === "REGISTERED"
            ? `You have successfully registered for ${event.title}`
            : `You have been added to the waitlist for ${event.title}`,
        actionUrl: `/events/${eventId}`,
        metadata: {
          eventId: eventId,
          eventTitle: event.title,
          registrationStatus,
        },
      },
    });

    return successResponse(registration, 201);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * DELETE /api/events/[eventId]/register
 * Cancel event registration
 *
 * @param eventId - Event ID
 * @returns Success message
 */
export async function DELETE(request: NextRequest, context: { params?: unknown }) {
  const params = context?.params;
  const resolvedParams =
    params && typeof (params as { then?: () => void }).then === "function"
      ? await params
      : (params ?? {});
  const { eventId } = resolvedParams as { eventId?: string };
  if (!eventId) return formatErrorResponse(new Error("Missing eventId"));
  try {
    const userId = await requireAuth();

    const registration = await prisma.eventRegistration.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId: eventId,
        },
      },
    });

    if (!registration) {
      throw new NotFoundError("Registration not found");
    }

    if (registration.status === "CANCELLED") {
      throw new BadRequestError("Registration is already cancelled");
    }

    // Update registration status to cancelled
    await prisma.eventRegistration.update({
      where: { id: registration.id },
      data: {
        status: "CANCELLED",
      },
    });

    // If there's a waitlist, promote the first person
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { maxParticipants: true, title: true },
    });

    if (event?.maxParticipants && registration.status === "REGISTERED") {
      const waitlistedUser = await prisma.eventRegistration.findFirst({
        where: {
          eventId: eventId,
          status: "WAITLISTED",
        },
        orderBy: {
          registeredAt: "asc",
        },
      });

      if (waitlistedUser) {
        await prisma.eventRegistration.update({
          where: { id: waitlistedUser.id },
          data: {
            status: "REGISTERED",
          },
        });

        // Notify promoted user
        await prisma.notification.create({
          data: {
            userId: waitlistedUser.userId,
            type: "EVENT_REMINDER",
            title: "Promoted from Waitlist",
            message: `You have been promoted from the waitlist for ${event.title}`,
            actionUrl: `/events/${eventId}`,
            metadata: {
              eventId: eventId,
              eventTitle: event.title,
            },
          },
        });
      }
    }

    return successResponse({ message: "Registration cancelled successfully" });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
