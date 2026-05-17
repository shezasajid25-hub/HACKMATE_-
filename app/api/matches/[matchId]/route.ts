/**
 * Individual Match API Routes
 * Handle specific match operations
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { UnauthorizedError, NotFoundError, formatErrorResponse } from "@/lib/api-error";

/**
 * GET /api/matches/[matchId]
 * Get details of a specific match
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  const params = context?.params;
  const resolvedParams =
    params && typeof (params as { then?: () => void }).then === "function"
      ? await params
      : (params ?? {});
  const { matchId } = resolvedParams as { matchId?: string };
  if (!matchId) return formatErrorResponse(new Error("Missing matchId"));
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new UnauthorizedError("Authentication required");
    }

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email! },
      select: { id: true },
    });

    if (!dbUser) {
      throw new NotFoundError("User not found");
    }

    // Get match details
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        matchedUser: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            bio: true,
            location: true,
            githubUrl: true,
            linkedinUrl: true,
            portfolioUrl: true,
            lookingForTeam: true,
            skills: {
              select: {
                skillName: true,
                proficiency: true,
                yearsOfExp: true,
              },
            },
            interests: {
              select: {
                interest: true,
              },
            },
          },
        },
      },
    });

    if (!match) {
      throw new NotFoundError("Match not found");
    }

    // Verify the match belongs to the authenticated user
    if (match.userId !== dbUser.id) {
      throw new UnauthorizedError("You do not have access to this match");
    }

    return NextResponse.json({
      success: true,
      data: {
        ...match,
        matchedUser: {
          ...match.matchedUser,
          interests: match.matchedUser.interests.map((i) => i.interest),
        },
      },
    });
  } catch (error) {
    console.error("Error fetching match:", error);
    return formatErrorResponse(error);
  }
}

/**
 * PATCH /api/matches/[matchId]
 * Update match status
 */
export async function PATCH(request: NextRequest, context: { params?: unknown }) {
  const params = context?.params;
  const resolvedParams =
    params && typeof (params as { then?: () => void }).then === "function"
      ? await params
      : (params ?? {});
  const { matchId } = resolvedParams as { matchId?: string };
  if (!matchId) return formatErrorResponse(new Error("Missing matchId"));
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new UnauthorizedError("Authentication required");
    }
    const body = await request.json();
    const { status } = body;

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email! },
      select: { id: true },
    });

    if (!dbUser) {
      throw new NotFoundError("User not found");
    }

    // Get existing match
    const existingMatch = await prisma.match.findUnique({
      where: { id: matchId },
    });

    if (!existingMatch) {
      throw new NotFoundError("Match not found");
    }

    // Verify ownership
    if (existingMatch.userId !== dbUser.id) {
      throw new UnauthorizedError("You do not have access to this match");
    }

    // Update match
    const updatedMatch = await prisma.match.update({
      where: { id: matchId },
      data: {
        status,
        viewedAt: status === "VIEWED" ? new Date() : existingMatch.viewedAt,
      },
      include: {
        matchedUser: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedMatch,
      message: "Match updated successfully",
    });
  } catch (error) {
    console.error("Error updating match:", error);
    return formatErrorResponse(error);
  }
}

/**
 * DELETE /api/matches/[matchId]
 * Delete a match
 */
export async function DELETE(request: NextRequest, context: { params?: unknown }) {
  const params = context?.params;
  const resolvedParams =
    params && typeof (params as { then?: () => void }).then === "function"
      ? await params
      : (params ?? {});
  const { matchId } = resolvedParams as { matchId?: string };
  if (!matchId) return formatErrorResponse(new Error("Missing matchId"));
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new UnauthorizedError("Authentication required");
    }

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email! },
      select: { id: true },
    });

    if (!dbUser) {
      throw new NotFoundError("User not found");
    }

    // Get existing match
    const existingMatch = await prisma.match.findUnique({
      where: { id: matchId },
    });

    if (!existingMatch) {
      throw new NotFoundError("Match not found");
    }

    // Verify ownership
    if (existingMatch.userId !== dbUser.id) {
      throw new UnauthorizedError("You do not have access to this match");
    }

    // Delete match
    await prisma.match.delete({
      where: { id: matchId },
    });

    return NextResponse.json({
      success: true,
      message: "Match deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting match:", error);
    return formatErrorResponse(error);
  }
}
