import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { updateTeamSchema } from "@/lib/validations/team";
import {
  formatErrorResponse,
  successResponse,
  NotFoundError,
  ForbiddenError,
} from "@/lib/api-error";
import { teamCache } from "@/lib/redis";
import { rateLimiters } from "@/lib/rate-limit";

/**
 * GET /api/teams/[teamId]
 * Get a specific team's details
 *
 * @param teamId - Team ID
 * @returns Team details with members
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.api(async (request: NextRequest, context: { params?: unknown }) => {
    try {
      await requireAuth();
      const params = context?.params;
      const resolvedParams =
        params && typeof (params as { then?: () => void }).then === "function"
          ? await params
          : (params ?? {});
      const { teamId } = resolvedParams as { teamId?: string };
      if (!teamId) {
        return formatErrorResponse(new Error("Missing teamId"));
      }

      // Try to get from cache
      const cachedTeam = await teamCache.get(teamId);
      if (cachedTeam) {
        return successResponse(cachedTeam);
      }

      const team = await prisma.team.findUnique({
        where: { id: teamId },
        include: {
          owner: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
          event: {
            select: {
              id: true,
              title: true,
              startDate: true,
              endDate: true,
            },
          },
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  avatar: true,
                  bio: true,
                  skills: {
                    select: {
                      skillName: true,
                      proficiency: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              joinedAt: "asc",
            },
          },
          projects: {
            select: {
              id: true,
              title: true,
              shortDesc: true,
              coverImage: true,
            },
          },
          _count: {
            select: {
              invitations: true,
            },
          },
        },
      });

      if (!team) {
        throw new NotFoundError("Team not found");
      }

      // Cache the team
      await teamCache.set(teamId, team);

      return successResponse(team);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}

/**
 * PATCH /api/teams/[teamId]
 * Update a team
 * Only team owner can update
 *
 * @param teamId - Team ID
 * @body Team fields to update
 * @returns Updated team
 */
export async function PATCH(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.write(async (request: NextRequest, context: { params?: unknown }) => {
    try {
      const userId = await requireAuth();
      const params = context?.params;
      const resolvedParams =
        params && typeof (params as { then?: () => void }).then === "function"
          ? await params
          : (params ?? {});
      const { teamId } = resolvedParams as { teamId?: string };
      if (!teamId) {
        return formatErrorResponse(new Error("Missing teamId"));
      }

      // Check if user is team owner
      const team = await prisma.team.findUnique({
        where: { id: teamId },
        select: { ownerId: true },
      });

      if (!team) {
        throw new NotFoundError("Team not found");
      }

      if (team.ownerId !== userId) {
        throw new ForbiddenError("Only team owner can update the team");
      }

      const body = await request.json();
      const validatedData = updateTeamSchema.parse(body);

      const updatedTeam = await prisma.team.update({
        where: { id: teamId },
        data: validatedData,
        include: {
          owner: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
          _count: {
            select: {
              members: true,
            },
          },
        },
      });

      // Invalidate team cache
      await teamCache.invalidate(teamId);

      return successResponse(updatedTeam);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}

/**
 * DELETE /api/teams/[teamId]
 * Delete a team
 * Only team owner can delete
 *
 * @param teamId - Team ID
 * @returns Success message
 */
export async function DELETE(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.write(async (request: NextRequest, context: { params?: unknown }) => {
    try {
      const userId = await requireAuth();
      const params = context?.params;
      const resolvedParams =
        params && typeof (params as { then?: () => void }).then === "function"
          ? await params
          : (params ?? {});
      const { teamId } = resolvedParams as { teamId?: string };
      if (!teamId) {
        return formatErrorResponse(new Error("Missing teamId"));
      }

      // Check if user is team owner
      const team = await prisma.team.findUnique({
        where: { id: teamId },
        select: { ownerId: true },
      });

      if (!team) {
        throw new NotFoundError("Team not found");
      }

      if (team.ownerId !== userId) {
        throw new ForbiddenError("Only team owner can delete the team");
      }

      await prisma.team.delete({
        where: { id: teamId },
      });

      // Invalidate team cache
      await teamCache.invalidate(teamId);

      return successResponse({ message: "Team deleted successfully" });
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}
