import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { formatErrorResponse, successResponse, ForbiddenError } from "@/lib/api-error";
import { z } from "zod";

const createMessageSchema = z.object({
  content: z.string().min(1, "Message cannot be empty").max(5000, "Message too long"),
});

/**
 * GET /api/teams/[teamId]/messages
 * Get all messages for a team
 *
 * @param teamId - Team ID
 * @query limit - Number of messages to fetch (default: 50)
 * @query before - Cursor for pagination (message ID)
 * @returns List of team messages
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  try {
    const userId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { teamId } = resolvedParams as { teamId?: string };
    if (!teamId) return formatErrorResponse(new Error("Missing teamId"));

    // Check if user is a member of the team
    const member = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    });

    if (!member) {
      throw new ForbiddenError("You are not a member of this team");
    }

    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 100);
    const before = searchParams.get("before");

    const where: Prisma.TeamMessageWhereInput = { teamId };
    if (before) {
      where.id = { lt: before };
    }

    const messages = await prisma.teamMessage.findMany({
      where,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    return successResponse({
      messages: messages.reverse(), // Return in chronological order
      hasMore: messages.length === limit,
      cursor: messages.length > 0 ? messages[0].id : null,
    });
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * POST /api/teams/[teamId]/messages
 * Send a message to the team
 *
 * @param teamId - Team ID
 * @body content - Message content
 * @returns Created message
 */
export async function POST(request: NextRequest, context: { params?: unknown }) {
  try {
    const userId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { teamId } = resolvedParams as { teamId?: string };
    if (!teamId) return formatErrorResponse(new Error("Missing teamId"));

    // Check if user is a member of the team
    const member = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    });

    if (!member) {
      throw new ForbiddenError("You are not a member of this team");
    }

    const body = await request.json();
    const { content } = createMessageSchema.parse(body);

    // Create message and activity in a transaction
    const [message] = await prisma.$transaction(async (tx) => {
      const msg = await tx.teamMessage.create({
        data: {
          teamId,
          userId,
          content,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
      });

      // Create activity
      await tx.teamActivity.create({
        data: {
          teamId,
          userId,
          activityType: "MESSAGE_SENT",
          description: `${msg.user.name || "Someone"} sent a message`,
          metadata: {
            messageId: msg.id,
          },
        },
      });

      return [msg];
    });

    // TODO: Send real-time notification to team members

    return successResponse(message, 201);
  } catch (error) {
    return formatErrorResponse(error);
  }
}
