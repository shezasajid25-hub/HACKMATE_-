import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireOwnership } from "@/lib/auth-helpers";
import { updateUserProfileSchema } from "@/lib/validations/user";
import { formatErrorResponse, successResponse, NotFoundError } from "@/lib/api-error";
import { userCache } from "@/lib/redis";
import { rateLimiters } from "@/lib/rate-limit";

/**
 * GET /api/users/[userId]
 * Get a specific user's profile
 *
 * @param userId - User ID
 * @returns User profile data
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
      const { userId } = resolvedParams as { userId?: string };
      if (!userId) {
        return formatErrorResponse(new Error("Missing userId"));
      }

      // Try to get from cache
      const cachedUser = await userCache.get(userId);
      if (cachedUser) {
        return successResponse(cachedUser);
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          bio: true,
          location: true,
          githubUrl: true,
          linkedinUrl: true,
          portfolioUrl: true,
          lookingForTeam: true,
          availableForHire: true,
          createdAt: true,
          lastActiveAt: true,
          skills: {
            select: {
              id: true,
              skillName: true,
              proficiency: true,
              yearsOfExp: true,
            },
          },
          interests: {
            select: {
              id: true,
              interest: true,
            },
          },
          _count: {
            select: {
              teams: true,
              projects: true,
              matches: true,
            },
          },
        },
      });

      if (!user) {
        throw new NotFoundError("User not found");
      }

      // Cache the user profile
      await userCache.set(userId, user);

      return successResponse(user);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}

/**
 * PATCH /api/users/[userId]
 * Update a user's profile
 * Only the user themselves can update their profile
 *
 * @param userId - User ID
 * @body User profile fields to update
 * @returns Updated user profile
 */
export async function PATCH(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.write(async (request: NextRequest, context: { params?: unknown }) => {
    try {
      const params = context?.params;
      const resolvedParams =
        params && typeof (params as { then?: () => void }).then === "function"
          ? await params
          : (params ?? {});
      const { userId } = resolvedParams as { userId?: string };
      if (!userId) {
        return formatErrorResponse(new Error("Missing userId"));
      }
      await requireOwnership(userId);

      const body = await request.json();
      const validatedData = updateUserProfileSchema.parse(body);

      // Update user profile
      const user = await prisma.user.update({
        where: { id: userId },
        data: {
          ...validatedData,
          updatedAt: new Date(),
        },
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          bio: true,
          location: true,
          githubUrl: true,
          linkedinUrl: true,
          portfolioUrl: true,
          lookingForTeam: true,
          availableForHire: true,
          updatedAt: true,
        },
      });

      // Invalidate user cache
      await userCache.invalidate(userId);

      return successResponse(user);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}

/**
 * DELETE /api/users/[userId]
 * Delete a user account
 * Only the user themselves can delete their account
 *
 * @param userId - User ID
 * @returns Success message
 */
export async function DELETE(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.write(async (request: NextRequest, context: { params?: unknown }) => {
    try {
      const params = context?.params;
      const resolvedParams =
        params && typeof (params as { then?: () => void }).then === "function"
          ? await params
          : (params ?? {});
      const { userId } = resolvedParams as { userId?: string };
      if (!userId) {
        return formatErrorResponse(new Error("Missing userId"));
      }
      await requireOwnership(userId);

      // Delete user (cascade will handle related records)
      await prisma.user.delete({
        where: { id: userId },
      });

      // Invalidate user cache
      await userCache.invalidate(userId);

      return successResponse({ message: "User account deleted successfully" });
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}
