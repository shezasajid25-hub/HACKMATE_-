import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { updateTeamMemberSchema } from "@/lib/validations/team";
import {
  formatErrorResponse,
  successResponse,
  NotFoundError,
  ForbiddenError,
} from "@/lib/api-error";
import { TeamRole } from "@prisma/client";
import { teamCache } from "@/lib/redis";

/**
 * PATCH /api/teams/[teamId]/members/[userId]
 * Update a team member's role
 * Only owner can change roles
 *
 * @param teamId - Team ID
 * @param userId - User ID of the member
 * @body role - New role
 * @returns Updated team member
 */
export async function PATCH(request: NextRequest, context: { params?: unknown }) {
  try {
    const currentUserId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { teamId, userId } = resolvedParams as { teamId?: string; userId?: string };
    if (!teamId || !userId) return formatErrorResponse(new Error("Missing teamId or userId"));

    // Check if current user is owner
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      select: { ownerId: true },
    });

    if (!team) {
      throw new NotFoundError("Team not found");
    }

    if (team.ownerId !== currentUserId) {
      throw new ForbiddenError("Only team owner can change member roles");
    }

    // Cannot change owner's role
    if (userId === team.ownerId) {
      throw new ForbiddenError("Cannot change owner role");
    }

    const body = await request.json();
    const { role } = updateTeamMemberSchema.parse(body);

    // Cannot assign OWNER role
    if (role === TeamRole.OWNER) {
      throw new ForbiddenError("Cannot assign OWNER role. Transfer ownership instead.");
    }

    const updatedMember = await prisma.teamMember.update({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
      data: { role },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });

    // Invalidate team cache
    await teamCache.invalidate(teamId);

    // Notify the user
    await prisma.notification.create({
      data: {
        userId,
        type: "SYSTEM",
        title: "Role Updated",
        message: `Your role has been updated to ${role}`,
        actionUrl: `/teams/${teamId}`,
      },
    });

    return successResponse(updatedMember);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * DELETE /api/teams/[teamId]/members/[userId]
 * Remove a member from the team or leave the team
 * Owner can remove any member, members can remove themselves
 *
 * @param teamId - Team ID
 * @param userId - User ID of the member to remove
 * @returns Success message
 */
export async function DELETE(request: NextRequest, context: { params?: unknown }) {
  try {
    const currentUserId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { teamId, userId } = resolvedParams as { teamId?: string; userId?: string };
    if (!teamId || !userId) return formatErrorResponse(new Error("Missing teamId or userId"));

    const team = await prisma.team.findUnique({
      where: { id: teamId },
      select: {
        ownerId: true,
        name: true,
      },
    });

    if (!team) {
      throw new NotFoundError("Team not found");
    }

    // Check permissions
    const isOwner = team.ownerId === currentUserId;
    const isSelf = userId === currentUserId;

    if (!isOwner && !isSelf) {
      throw new ForbiddenError("You can only remove yourself or be removed by the owner");
    }

    // Cannot remove the owner
    if (userId === team.ownerId) {
      throw new ForbiddenError("Owner cannot be removed. Transfer ownership or delete the team.");
    }

    // Check if member exists
    const member = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    });

    if (!member) {
      throw new NotFoundError("Member not found in this team");
    }

    // Remove member
    await prisma.teamMember.delete({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    });

    // Invalidate team cache
    await teamCache.invalidate(teamId);

    // Create notification
    const message = isSelf
      ? `You have left the team "${team.name}"`
      : `You have been removed from the team "${team.name}"`;

    await prisma.notification.create({
      data: {
        userId,
        type: "SYSTEM",
        title: isSelf ? "Left Team" : "Removed from Team",
        message,
      },
    });

    return successResponse({
      message: isSelf ? "Successfully left the team" : "Member removed successfully",
    });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
