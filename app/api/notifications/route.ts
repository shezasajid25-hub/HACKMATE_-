import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { formatErrorResponse, successResponse } from "@/lib/api-error";
import { z } from "zod";

/**
 * Query schema for notifications
 */
const getNotificationsQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  isRead: z
    .string()
    .transform((val) => val === "true")
    .optional(),
  type: z
    .enum([
      "MATCH_FOUND",
      "TEAM_INVITATION",
      "TEAM_REQUEST",
      "EVENT_REMINDER",
      "PROJECT_LIKE",
      "SYSTEM",
    ])
    .optional(),
});

/**
 * GET /api/notifications
 * Get user's notifications with optional filtering
 *
 * @query page - Page number (default: 1)
 * @query limit - Items per page (default: 20, max: 100)
 * @query isRead - Filter by read status
 * @query type - Filter by notification type
 *
 * @returns Paginated list of notifications
 */
export async function GET(request: NextRequest) {
  try {
    const userId = await requireAuth();

    const { searchParams } = new URL(request.url);
    const query = getNotificationsQuerySchema.parse(Object.fromEntries(searchParams));

    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.NotificationWhereInput = {
      userId,
    };

    if (query.isRead !== undefined) {
      where.isRead = query.isRead;
    }

    if (query.type) {
      where.type = query.type;
    }

    // Get total count
    const total = await prisma.notification.count({ where });

    // Get notifications
    const notifications = await prisma.notification.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
    });

    // Get unread count
    const unreadCount = await prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });

    return successResponse({
      data: notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      meta: {
        unreadCount,
      },
    });
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * POST /api/notifications
 * Create a new notification (system use only - could be restricted)
 *
 * @body Notification data
 * @returns Created notification
 */
export async function POST(request: NextRequest) {
  try {
    await requireAuth();

    const body = await request.json();

    const createNotificationSchema = z.object({
      userId: z.string().uuid(),
      type: z.enum([
        "MATCH_FOUND",
        "TEAM_INVITATION",
        "TEAM_REQUEST",
        "EVENT_REMINDER",
        "PROJECT_LIKE",
        "SYSTEM",
      ]),
      title: z.string().min(1).max(200),
      message: z.string().min(1).max(1000),
      actionUrl: z.string().optional(),
      metadata: z.record(z.string(), z.any()).optional(),
    });

    const validatedData = createNotificationSchema.parse(body);

    const notification = await prisma.notification.create({
      data: validatedData,
    });

    return successResponse(notification, 201);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * PATCH /api/notifications
 * Mark all notifications as read
 *
 * @returns Success message with count
 */
export async function PATCH() {
  try {
    const userId = await requireAuth();

    const result = await prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return successResponse({
      message: "All notifications marked as read",
      count: result.count,
    });
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * DELETE /api/notifications
 * Delete all read notifications
 *
 * @returns Success message with count
 */
export async function DELETE() {
  try {
    const userId = await requireAuth();

    const result = await prisma.notification.deleteMany({
      where: {
        userId,
        isRead: true,
      },
    });

    return successResponse({
      message: "Read notifications deleted",
      count: result.count,
    });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
