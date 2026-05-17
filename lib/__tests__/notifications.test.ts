/**
 * Tests for notification utilities
 */

import { prisma } from "@/lib/prisma";
import {
  NotificationType,
  createNotification,
  markAllAsRead,
  getUnreadCount,
  notifyMatch,
  notifyTeamInvitation,
} from "../notifications";

// Mock Prisma
jest.mock("@/lib/prisma", () => ({
  prisma: {
    notification: {
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      count: jest.fn(),
      findMany: jest.fn(),
    },
  },
}));

describe("Notification Utilities", () => {
  let mockPrisma: unknown;

  beforeEach(() => {
    mockPrisma = prisma;
    jest.clearAllMocks();
  });

  describe("createNotification", () => {
    it("should create a notification", async () => {
      const mockNotification = {
        id: "notif-123",
        userId: "user-123",
        type: "MATCH_FOUND",
        title: "New Match",
        message: "You have a new match!",
        isRead: false,
        createdAt: new Date(),
      };

      mockPrisma.notification.create.mockResolvedValue(mockNotification);

      const result = await createNotification({
        userId: "user-123",
        type: "MATCH_FOUND" as NotificationType,
        title: "New Match",
        message: "You have a new match!",
      });

      expect(result).toEqual(mockNotification);
      expect(mockPrisma.notification.create).toHaveBeenCalledWith({
        data: {
          userId: "user-123",
          type: "MATCH_FOUND",
          title: "New Match",
          message: "You have a new match!",
          actionUrl: undefined,
          metadata: undefined,
        },
      });
    });

    it("should handle optional fields", async () => {
      const mockNotification = {
        id: "notif-123",
        userId: "user-123",
        type: "SYSTEM",
        title: "System Message",
        message: "System notification",
        isRead: false,
        createdAt: new Date(),
        actionUrl: "/dashboard",
        metadata: { key: "value" },
      };

      mockPrisma.notification.create.mockResolvedValue(mockNotification);

      const result = await createNotification({
        userId: "user-123",
        type: "SYSTEM" as NotificationType,
        title: "System Message",
        message: "System notification",
        actionUrl: "/dashboard",
        metadata: { key: "value" },
      });

      expect(result).toEqual(mockNotification);
    });
  });

  describe("markAllAsRead", () => {
    it("should mark all notifications as read", async () => {
      const mockResult = { count: 5 };

      mockPrisma.notification.updateMany.mockResolvedValue(mockResult);

      const result = await markAllAsRead("user-123");

      expect(result).toEqual(mockResult);
      expect(mockPrisma.notification.updateMany).toHaveBeenCalledWith({
        where: {
          userId: "user-123",
          isRead: false,
        },
        data: {
          isRead: true,
          readAt: expect.any(Date),
        },
      });
    });
  });

  describe("getUnreadCount", () => {
    it("should return unread notification count", async () => {
      mockPrisma.notification.count.mockResolvedValue(5);

      const count = await getUnreadCount("user-123");

      expect(count).toBe(5);
      expect(mockPrisma.notification.count).toHaveBeenCalledWith({
        where: {
          userId: "user-123",
          isRead: false,
        },
      });
    });

    it("should return 0 when no unread notifications", async () => {
      mockPrisma.notification.count.mockResolvedValue(0);

      const count = await getUnreadCount("user-123");

      expect(count).toBe(0);
    });
  });

  describe("notifyMatch", () => {
    it("should create a match notification", async () => {
      const mockNotification = {
        id: "notif-123",
        userId: "user-123",
        type: "MATCH_FOUND",
        title: "New Match Found!",
        message: "You matched with John Doe (85% compatibility)",
        actionUrl: "/matches/user-456",
        metadata: {
          matchedUserId: "user-456",
          matchScore: 85,
        },
        isRead: false,
        createdAt: new Date(),
      };

      mockPrisma.notification.create.mockResolvedValue(mockNotification);

      const result = await notifyMatch("user-123", "user-456", "John Doe", 85);

      expect(result).toEqual(mockNotification);
      expect(mockPrisma.notification.create).toHaveBeenCalled();
    });
  });

  describe("notifyTeamInvitation", () => {
    it("should create a team invitation notification", async () => {
      const mockNotification = {
        id: "notif-123",
        userId: "user-123",
        type: "TEAM_INVITATION",
        title: "Team Invitation",
        message: 'Jane Smith invited you to join "Awesome Team"',
        actionUrl: "/teams/team-456",
        metadata: {
          teamId: "team-456",
          teamName: "Awesome Team",
        },
        isRead: false,
        createdAt: new Date(),
      };

      mockPrisma.notification.create.mockResolvedValue(mockNotification);

      const result = await notifyTeamInvitation(
        "user-123",
        "team-456",
        "Awesome Team",
        "Jane Smith"
      );

      expect(result).toEqual(mockNotification);
      expect(mockPrisma.notification.create).toHaveBeenCalled();
    });
  });
});
