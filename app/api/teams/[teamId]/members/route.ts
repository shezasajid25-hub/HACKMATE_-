import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { addTeamMemberSchema } from "@/lib/validations/team";
import {
  formatErrorResponse,
  successResponse,
  NotFoundError,
  ForbiddenError,
  BadRequestError,
} from "@/lib/api-error";
import { TeamRole } from "@prisma/client";
import { teamCache } from "@/lib/redis";

/**
 * GET /api/teams/[teamId]/members
 * Get all members of a team
 *
 * @param teamId - Team ID
 * @returns List of team members with their details
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  try {
    await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { teamId } = resolvedParams as { teamId?: string };
    if (!teamId) return formatErrorResponse(new Error("Missing teamId"));

    const team = await prisma.team.findUnique({
      where: { id: teamId },
      select: { id: true },
    });

    if (!team) {
      throw new NotFoundError("Team not found");
    }

    const members = await prisma.teamMember.findMany({
      where: { teamId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            bio: true,
            githubUrl: true,
            linkedinUrl: true,
            skills: {
              select: {
                skillName: true,
                proficiency: true,
                yearsOfExp: true,
              },
            },
          },
        },
      },
      orderBy: [
        { role: "asc" }, // OWNER first, then ADMIN, then MEMBER
        { joinedAt: "asc" },
      ],
    });

    return successResponse(members);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * POST /api/teams/[teamId]/members
 * Add a member to the team (direct add by owner/admin)
 *
 * @param teamId - Team ID
 * @body userId - User ID to add
 * @body role - Role to assign (default: MEMBER)
 * @returns Added team member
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
      throw new ForbiddenError("Only team owner or admin can add members");
    }

    // Check if team is full
    if (currentMember.team._count.members >= currentMember.team.maxMembers) {
      throw new BadRequestError("Team is full");
    }

    const body = await request.json();
    const { userId, role } = addTeamMemberSchema.parse(body);

    // Check if user exists
    const userExists = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!userExists) {
      throw new NotFoundError("User not found");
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
      throw new BadRequestError("User is already a member of this team");
    }

    // Add member
    const newMember = await prisma.teamMember.create({
      data: {
        teamId,
        userId,
        role,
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

    // Create notification for the added user
    await prisma.notification.create({
      data: {
        userId,
        type: "TEAM_INVITATION",
        title: "Added to Team",
        message: `You have been added to the team`,
        actionUrl: `/teams/${teamId}`,
      },
    });

    return successResponse(newMember, 201);
  } catch (error) {
    return formatErrorResponse(error);
  }
}
