/**
 * Match Management API Routes
 * Handles match requests, retrieval, and management
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { refreshMatches, getCachedMatches } from "@/lib/matching";
import { createClient } from "@/lib/supabase/server";
import {
  UnauthorizedError,
  NotFoundError,
  BadRequestError,
  formatErrorResponse,
} from "@/lib/api-error";

/**
 * GET /api/matches
 * Get matches for the authenticated user
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new UnauthorizedError("Authentication required");
    }

    const searchParams = request.nextUrl.searchParams;
    const refresh = searchParams.get("refresh") === "true";
    const limit = parseInt(searchParams.get("limit") || "10");
    const minScore = parseFloat(searchParams.get("minScore") || "0.5");

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email! },
      select: { id: true },
    });

    if (!dbUser) {
      throw new NotFoundError("User not found");
    }

    let matches;
    if (refresh) {
      // Refresh matches (recalculate)
      matches = await refreshMatches(dbUser.id, { minScore, maxResults: limit });
    } else {
      // Get cached matches
      matches = await getCachedMatches(dbUser.id, limit);

      // If no cached matches, calculate new ones
      if (matches.length === 0) {
        matches = await refreshMatches(dbUser.id, { minScore, maxResults: limit });
      }
    }

    // Fetch full user details for each match
    const matchedUserIds = matches.map((m) => m.userId);
    const matchedUsers = await prisma.user.findMany({
      where: { id: { in: matchedUserIds } },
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
    });

    // Combine match scores with user details
    const enrichedMatches = matches.map((match) => {
      const user = matchedUsers.find((u) => u.id === match.userId);
      return {
        ...match,
        user: user
          ? {
              ...user,
              interests: user.interests.map((i) => i.interest),
            }
          : null,
      };
    });

    return NextResponse.json({
      success: true,
      data: enrichedMatches,
      meta: {
        total: enrichedMatches.length,
        cached: !refresh,
      },
    });
  } catch (error) {
    console.error("Error fetching matches:", error);
    return formatErrorResponse(error);
  }
}

/**
 * POST /api/matches
 * Create a match request or update match status
 */
export async function POST(request: NextRequest) {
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
    const { matchedUserId, action } = body;

    if (!matchedUserId) {
      throw new BadRequestError("matchedUserId is required");
    }

    if (!action || !["like", "pass", "connect"].includes(action)) {
      throw new BadRequestError("Invalid action. Must be: like, pass, or connect");
    }

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email! },
      select: { id: true, name: true },
    });

    if (!dbUser) {
      throw new NotFoundError("User not found");
    }

    // Check if match already exists
    const existingMatch = await prisma.match.findUnique({
      where: {
        userId_matchedUserId: {
          userId: dbUser.id,
          matchedUserId,
        },
      },
    });

    let match;
    const statusMap: Record<string, "LIKED" | "PASSED" | "CONNECTED"> = {
      like: "LIKED",
      pass: "PASSED",
      connect: "CONNECTED",
    };

    if (existingMatch) {
      // Update existing match
      match = await prisma.match.update({
        where: { id: existingMatch.id },
        data: {
          status: statusMap[action],
          viewedAt: new Date(),
        },
        include: {
          matchedUser: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
        },
      });
    } else {
      throw new NotFoundError("Match not found. Please refresh matches first.");
    }

    // Check for mutual match (both users liked each other)
    if (action === "like") {
      const reciprocalMatch = await prisma.match.findFirst({
        where: {
          userId: matchedUserId,
          matchedUserId: dbUser.id,
          status: "LIKED",
        },
      });

      if (reciprocalMatch) {
        // Update both matches to CONNECTED
        await prisma.$transaction([
          prisma.match.update({
            where: { id: match.id },
            data: { status: "CONNECTED" },
          }),
          prisma.match.update({
            where: { id: reciprocalMatch.id },
            data: { status: "CONNECTED" },
          }),
        ]);

        // Create notifications for both users
        await prisma.notification.createMany({
          data: [
            {
              userId: dbUser.id,
              type: "MATCH_FOUND",
              title: "New Match! 🎉",
              message: `You and ${match.matchedUser.name || "someone"} matched! Start collaborating now.`,
              actionUrl: `/matches/${matchedUserId}`,
            },
            {
              userId: matchedUserId,
              type: "MATCH_FOUND",
              title: "New Match! 🎉",
              message: `You and ${dbUser.name || "someone"} matched! Start collaborating now.`,
              actionUrl: `/matches/${dbUser.id}`,
            },
          ],
        });

        return NextResponse.json({
          success: true,
          data: {
            ...match,
            status: "CONNECTED",
            mutualMatch: true,
          },
          message: "It's a match! 🎉",
        });
      }
    }

    // Create notification for the action
    if (action === "like") {
      await prisma.notification.create({
        data: {
          userId: matchedUserId,
          type: "MATCH_FOUND",
          title: "Someone liked your profile!",
          message: `${dbUser.name} is interested in collaborating with you.`,
          actionUrl: `/matches/${dbUser.id}`,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: match,
      message: action === "like" ? "Match request sent!" : "Match updated",
    });
  } catch (error) {
    console.error("Error creating match request:", error);
    return formatErrorResponse(error);
  }
}
