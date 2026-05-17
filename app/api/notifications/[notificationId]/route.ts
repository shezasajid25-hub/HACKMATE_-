import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import {
  formatErrorResponse,
  successResponse,
  NotFoundError,
  ForbiddenError,
} from "@/lib/api-error";

/**
 * GET /api/notifications/[notificationId]
 * Get a specific notification
 *
 * @param notificationId - Notification ID
 * @returns Notification data
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  try {
    const userId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { notificationId } = resolvedParams as { notificationId?: string };
    if (!notificationId) throw new NotFoundError("Missing notificationId");

    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundError("Notification not found");
    }

    if (notification.userId !== userId) {
      throw new ForbiddenError("You do not have permission to view this notification");
    }

    return successResponse(notification);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * PATCH /api/notifications/[notificationId]
 * Mark a notification as read/unread
 *
 * @param notificationId - Notification ID
 * @body { isRead: boolean }
 * @returns Updated notification
 */
export async function PATCH(request: NextRequest, context: { params?: unknown }) {
  try {
    const userId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { notificationId } = resolvedParams as { notificationId?: string };
    if (!notificationId) throw new NotFoundError("Missing notificationId");

    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundError("Notification not found");
    }

    if (notification.userId !== userId) {
      throw new ForbiddenError("You do not have permission to update this notification");
    }

    const body = await request.json();
    const isRead = body.isRead ?? true;

    const updatedNotification = await prisma.notification.update({
      where: { id: notificationId },
      data: {
        isRead,
        readAt: isRead ? new Date() : null,
      },
    });

    return successResponse(updatedNotification);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * DELETE /api/notifications/[notificationId]
 * Delete a specific notification
 *
 * @param notificationId - Notification ID
 * @returns Success message
 */
export async function DELETE(request: NextRequest, context: { params?: unknown }) {
  try {
    const userId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { notificationId } = resolvedParams as { notificationId?: string };
    if (!notificationId) throw new NotFoundError("Missing notificationId");

    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundError("Notification not found");
    }

    if (notification.userId !== userId) {
      throw new ForbiddenError("You do not have permission to delete this notification");
    }

    await prisma.notification.delete({
      where: { id: notificationId },
    });

    return successResponse({ message: "Notification deleted successfully" });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
