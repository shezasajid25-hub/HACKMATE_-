import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { inviteToTeamSchema } from "@/lib/validations/team";
import {
  formatErrorResponse,
  successResponse,
  NotFoundError,
  ForbiddenError,
  BadRequestError,
} from "@/lib/api-error";
import { TeamRole, InvitationStatus } from "@prisma/client";

/**
 * GET /api/teams/[teamId]/invitations
 * Get all invitations for a team
 * Only owner and admins can view
 *
 * @param teamId - Team ID
 * @returns List of team invitations
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  try {
    const currentUserId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { teamId } = resolvedParams as { teamId?: string };
    if (!teamId) return formatErrorResponse(new Error("Missing teamId"));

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
      throw new ForbiddenError("Only team owner or admin can view invitations");
    }

    const invitations = await prisma.teamInvitation.findMany({
      where: { teamId },
      orderBy: {
        invitedAt: "desc",
      },
    });

    return successResponse(invitations);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * POST /api/teams/[teamId]/invitations
 * Invite a user to the team by email
 * Only owner and admins can invite
 *
 * @param teamId - Team ID
 * @body email - Email of user to invite
 * @returns Created invitation
 */
export async function POST(request: NextRequest, context: { params?: unknown }) {
  try {
    const currentUserId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { teamId } = resolvedParams as { teamId?: string };
    if (!teamId) return formatErrorResponse(new Error("Missing teamId"));

    // Check if current user is owner or admin
    const currentMember = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId: currentUserId,
        },
      },
      include: {
        team: {
          select: {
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

    if (!currentMember) {
      throw new ForbiddenError("You are not a member of this team");
    }

    if (currentMember.role !== TeamRole.OWNER && currentMember.role !== TeamRole.ADMIN) {
      throw new ForbiddenError("Only team owner or admin can invite members");
    }

    // Check if team is full
    if (currentMember.team._count.members >= currentMember.team.maxMembers) {
      throw new BadRequestError("Team is full");
    }

    const body = await request.json();
    const { email } = inviteToTeamSchema.parse(body);

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true },
    });

    if (!user) {
      throw new NotFoundError("User with this email not found");
    }

    // Check if user is already a member
    const existingMember = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId: user.id,
        },
      },
    });

    if (existingMember) {
      throw new BadRequestError("User is already a member of this team");
    }

    // Check if there's already a pending invitation
    const existingInvitation = await prisma.teamInvitation.findFirst({
      where: {
        teamId,
        email,
        status: InvitationStatus.PENDING,
      },
    });

    if (existingInvitation) {
      throw new BadRequestError("User already has a pending invitation");
    }

    // Create invitation
    const invitation = await prisma.teamInvitation.create({
      data: {
        teamId,
        email,
        status: InvitationStatus.PENDING,
      },
    });

    // Create notification for the invited user
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: "TEAM_INVITATION",
        title: "Team Invitation",
        message: `You have been invited to join "${currentMember.team.name}"`,
        actionUrl: `/teams/${teamId}/invitations/${invitation.id}`,
        metadata: {
          invitationId: invitation.id,
          teamId,
        },
      },
    });

    return successResponse(invitation, 201);
  } catch (error) {
    return formatErrorResponse(error);
  }
}
