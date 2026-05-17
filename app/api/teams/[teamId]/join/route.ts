import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import {
  formatErrorResponse,
  successResponse,
  NotFoundError,
  BadRequestError,
} from "@/lib/api-error";
import { TeamRole } from "@prisma/client";
import { teamCache } from "@/lib/redis";

/**
 * POST /api/teams/[teamId]/join
 * Join a team that is looking for members
 *
 * @param teamId - Team ID
 * @returns Team member record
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

    // Get team details
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      select: {
        id: true,
        name: true,
        isLookingForMembers: true,
        maxMembers: true,
        ownerId: true,
        _count: {
          select: {
            members: true,
          },
        },
      },
    });

    if (!team) {
      throw new NotFoundError("Team not found");
    }

    // Check if team is accepting members
    if (!team.isLookingForMembers) {
      throw new BadRequestError("This team is not currently accepting new members");
    }

    // Check if team is full
    if (team._count.members >= team.maxMembers) {
      throw new BadRequestError("Team is full");
    }

    // Check if user is already a member
    const existingMember = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    });

    if (existingMember) {
      throw new BadRequestError("You are already a member of this team");
    }

    // Add user to team
    const newMember = await prisma.teamMember.create({
      data: {
        teamId,
        userId,
        role: TeamRole.MEMBER,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            bio: true,
          },
        },
      },
    });

    // Invalidate team cache
    await teamCache.invalidate(teamId);

    // Notify team owner
    await prisma.notification.create({
      data: {
        userId: team.ownerId,
        type: "TEAM_REQUEST",
        title: "New Team Member",
        message: `${newMember.user.name || newMember.user.email} has joined your team "${team.name}"`,
        actionUrl: `/teams/${teamId}`,
      },
    });

    return successResponse(newMember, 201);
  } catch (error) {
    return formatErrorResponse(error);
  }
}
