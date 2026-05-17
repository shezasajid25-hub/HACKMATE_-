import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { formatErrorResponse, successResponse, ForbiddenError } from "@/lib/api-error";

/**
 * GET /api/teams/[teamId]/activity
 * Get activity feed for a team
 *
 * @param teamId - Team ID
 * @query limit - Number of activities to fetch (default: 50)
 * @query before - Cursor for pagination (activity ID)
 * @returns List of team activities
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

    const where: Prisma.TeamActivityWhereInput = { teamId };
    if (before) {
      where.id = { lt: before };
    }

    const activities = await prisma.teamActivity.findMany({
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
      activities,
      hasMore: activities.length === limit,
      cursor: activities.length > 0 ? activities[activities.length - 1].id : null,
    });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
