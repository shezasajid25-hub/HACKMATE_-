/**
 * Notification Utilities
 * Helper functions for creating and managing notifications
 */

import { prisma } from "@/lib/prisma";

export type NotificationType =
  | "MATCH_FOUND"
  | "TEAM_INVITATION"
  | "TEAM_REQUEST"
  | "EVENT_REMINDER"
  | "PROJECT_LIKE"
  | "SYSTEM";

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

interface CreateNotificationParams {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  actionUrl?: string;
  metadata?: Record<string, JsonValue>;
}

interface EventRegistration {
  userId: string;
}

interface EventWithRegistrations {
  id: string;
  title: string;
  registrations: EventRegistration[];
}

interface _UserIdRecord {
  id: string;
}

/**
 * Create a notification for a user
 */
export async function createNotification(params: CreateNotificationParams) {
  return await prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type,
      title: params.title,
      message: params.message,
      actionUrl: params.actionUrl,
      metadata: params.metadata,
    },
  });
}

/**
 * Create multiple notifications at once
 */
export async function createBulkNotifications(notifications: CreateNotificationParams[]) {
  return await prisma.notification.createMany({
    data: notifications.map((n) => ({
      userId: n.userId,
      type: n.type,
      title: n.title,
      message: n.message,
      actionUrl: n.actionUrl,
      metadata: n.metadata,
    })),
  });
}

/**
 * Get unread notification count for a user
 */
export async function getUnreadCount(userId: string): Promise<number> {
  return await prisma.notification.count({
    where: { userId, isRead: false },
  });
}

/**
 * Mark all notifications as read for a user
 */
export async function markAllAsRead(userId: string) {
  return await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true, readAt: new Date() },
  });
}

/**
 * Delete old read notifications (cleanup utility)
 * @param daysOld - Delete notifications older than this many days (default: 30)
 */
export async function deleteOldNotifications(daysOld: number = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);

  return await prisma.notification.deleteMany({
    where: {
      isRead: true,
      readAt: { lt: cutoffDate },
    },
  });
}

// Notification Templates

export const NotificationTemplates = {
  matchFound: (matchedUserName: string, matchScore: number) => ({
    title: "New Match Found!",
    message: `You matched with ${matchedUserName} (${Math.round(matchScore)}% compatibility)`,
  }),

  teamInvitation: (teamName: string, inviterName: string) => ({
    title: "Team Invitation",
    message: `${inviterName} invited you to join "${teamName}"`,
  }),

  teamJoinRequest: (userName: string, teamName: string) => ({
    title: "New Team Member",
    message: `${userName} has joined your team "${teamName}"`,
  }),

  teamMemberLeft: (userName: string, teamName: string) => ({
    title: "Team Member Left",
    message: `${userName} has left your team "${teamName}"`,
  }),

  eventRegistrationConfirmed: (eventTitle: string) => ({
    title: "Event Registration Confirmed",
    message: `You have successfully registered for ${eventTitle}`,
  }),

  eventWaitlisted: (eventTitle: string) => ({
    title: "Added to Event Waitlist",
    message: `You have been added to the waitlist for ${eventTitle}`,
  }),

  eventPromotedFromWaitlist: (eventTitle: string) => ({
    title: "Promoted from Waitlist",
    message: `You have been promoted from the waitlist for ${eventTitle}`,
  }),

  eventReminder: (eventTitle: string, daysUntil: number) => ({
    title: "Event Reminder",
    message: `${eventTitle} starts in ${daysUntil} day${daysUntil !== 1 ? "s" : ""}`,
  }),

  projectLiked: (projectTitle: string, likerName: string) => ({
    title: "Project Liked",
    message: `${likerName} liked your project "${projectTitle}"`,
  }),

  systemAnnouncement: (message: string) => ({
    title: "System Announcement",
    message,
  }),
};

/**
 * Send a match notification to a user
 */
export async function notifyMatch(
  userId: string,
  matchedUserId: string,
  matchedUserName: string,
  matchScore: number
) {
  const template = NotificationTemplates.matchFound(matchedUserName, matchScore);

  return await createNotification({
    userId,
    type: "MATCH_FOUND",
    title: template.title,
    message: template.message,
    actionUrl: `/matches/${matchedUserId}`,
    metadata: { matchedUserId, matchScore },
  });
}

/**
 * Send a team invitation notification
 */
export async function notifyTeamInvitation(
  userId: string,
  teamId: string,
  teamName: string,
  inviterName: string
) {
  const template = NotificationTemplates.teamInvitation(teamName, inviterName);

  return await createNotification({
    userId,
    type: "TEAM_INVITATION",
    title: template.title,
    message: template.message,
    actionUrl: `/teams/${teamId}`,
    metadata: { teamId, teamName },
  });
}

/**
 * Send event reminder notifications to all registered users
 */
export async function sendEventReminders(eventId: string, daysUntil: number) {
  const event = (await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      registrations: {
        where: { status: "REGISTERED" },
        select: { userId: true },
      },
    },
  })) as EventWithRegistrations | null;

  if (!event) {
    throw new Error("Event not found");
  }

  const template = NotificationTemplates.eventReminder(event.title, daysUntil);

  const notifications: CreateNotificationParams[] = event.registrations.map((reg) => ({
    userId: reg.userId,
    type: "EVENT_REMINDER" as NotificationType,
    title: template.title,
    message: template.message,
    actionUrl: `/events/${eventId}`,
    metadata: {
      eventId,
      eventTitle: event.title,
      daysUntil,
    },
  }));

  return await createBulkNotifications(notifications);
}
