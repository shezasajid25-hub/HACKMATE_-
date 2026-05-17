import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { respondToInvitationSchema } from "@/lib/validations/team";
import {
  formatErrorResponse,
  successResponse,
  NotFoundError,
  ForbiddenError,
  BadRequestError,
} from "@/lib/api-error";
import { InvitationStatus, TeamRole } from "@prisma/client";
import { teamCache } from "@/lib/redis";

/**
 * PATCH /api/teams/[teamId]/invitations/[invitationId]
 * Respond to a team invitation (accept or decline)
 *
 * @param teamId - Team ID
 * @param invitationId - Invitation ID
 * @body status - ACCEPTED or DECLINED
 * @returns Updated invitation
 */
export async function PATCH(request: NextRequest, context: { params?: unknown }) {
  try {
    const currentUserId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { teamId, invitationId } = resolvedParams as { teamId?: string; invitationId?: string };
    if (!teamId || !invitationId)
      return formatErrorResponse(new Error("Missing teamId or invitationId"));

    // Get current user's email
    const currentUser = await prisma.user.findUnique({
      where: { id: currentUserId },
      select: { email: true },
    });

    if (!currentUser) {
      throw new NotFoundError("User not found");
    }

    // Get invitation
    const invitation = await prisma.teamInvitation.findUnique({
      where: { id: invitationId },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            maxMembers: true,
            _count: {
              select: {
                members: true,
              },
            },
          },
        },
      },
    });

    if (!invitation) {
      throw new NotFoundError("Invitation not found");
    }

    if (invitation.teamId !== teamId) {
      throw new BadRequestError("Invitation does not belong to this team");
    }

    // Check if invitation is for current user
    if (invitation.email !== currentUser.email) {
      throw new ForbiddenError("This invitation is not for you");
    }

    // Check if invitation is still pending
    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestError(`Invitation has already been ${invitation.status.toLowerCase()}`);
    }

    const body = await request.json();
    const { status } = respondToInvitationSchema.parse(body);

    // If accepting, check if team is full
    if (status === InvitationStatus.ACCEPTED) {
      if (invitation.team._count.members >= invitation.team.maxMembers) {
        throw new BadRequestError("Team is full");
      }

      // Check if user is already a member
      const existingMember = await prisma.teamMember.findUnique({
        where: {
          teamId_userId: {
            teamId,
            userId: currentUserId,
          },
        },
      });

      if (existingMember) {
        throw new BadRequestError("You are already a member of this team");
      }
    }

    // Update invitation and potentially add member
    const [updatedInvitation] = await prisma.$transaction(async (tx) => {
      // Update invitation
      const inv = await tx.teamInvitation.update({
        where: { id: invitationId },
        data: {
          status,
          respondedAt: new Date(),
        },
      });

      // If accepted, add user as team member
      if (status === InvitationStatus.ACCEPTED) {
        await tx.teamMember.create({
          data: {
            teamId,
            userId: currentUserId,
            role: TeamRole.MEMBER,
          },
        });

        // Create notification for team owner
        const team = await tx.team.findUnique({
          where: { id: teamId },
          select: { ownerId: true },
        });

        if (team) {
          await tx.notification.create({
            data: {
              userId: team.ownerId,
              type: "TEAM_REQUEST",
              title: "Invitation Accepted",
              message: `${currentUser.email} has joined your team "${invitation.team.name}"`,
              actionUrl: `/teams/${teamId}`,
            },
          });
        }
      }

      return [inv];
    });

    // Invalidate team cache
    await teamCache.invalidate(teamId);

    return successResponse(updatedInvitation);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * DELETE /api/teams/[teamId]/invitations/[invitationId]
 * Cancel/delete an invitation
 * Only team owner/admin can delete
 *
 * @param teamId - Team ID
 * @param invitationId - Invitation ID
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
    const { teamId, invitationId } = resolvedParams as { teamId?: string; invitationId?: string };
    if (!teamId || !invitationId)
      return formatErrorResponse(new Error("Missing teamId or invitationId"));

    // Check if current user is owner or admin
    const currentMember = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId: currentUserId,
        },
      },
    });

    if (!currentMember) {
      throw new ForbiddenError("You are not a member of this team");
    }

    if (currentMember.role !== TeamRole.OWNER && currentMember.role !== TeamRole.ADMIN) {
      throw new ForbiddenError("Only team owner or admin can cancel invitations");
    }

    // Check if invitation exists and belongs to this team
    const invitation = await prisma.teamInvitation.findUnique({
      where: { id: invitationId },
    });

    if (!invitation) {
      throw new NotFoundError("Invitation not found");
    }

    if (invitation.teamId !== teamId) {
      throw new BadRequestError("Invitation does not belong to this team");
    }

    // Delete invitation
    await prisma.teamInvitation.delete({
      where: { id: invitationId },
    });

    return successResponse({ message: "Invitation cancelled successfully" });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
