/**
 * Match History API Routes
 * Track and retrieve match history
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { UnauthorizedError, NotFoundError, formatErrorResponse } from "@/lib/api-error";

/**
 * GET /api/matches/history
 * Get match history for the authenticated user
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
    const status = searchParams.get("status"); // Filter by status
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email! },
      select: { id: true },
    });

    if (!dbUser) {
      throw new NotFoundError("User not found");
    }

    // Build where clause
    const whereClause: Prisma.MatchWhereInput = {
      userId: dbUser.id,
    };

    if (status) {
      whereClause.status = status as Prisma.EnumMatchStatusFilter<"Match">;
    }

    // Get match history
    const [matches, total] = await Promise.all([
      prisma.match.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
        include: {
          matchedUser: {
            select: {
              id: true,
              name: true,
              avatar: true,
              location: true,
              lookingForTeam: true,
            },
          },
        },
      }),
      prisma.match.count({ where: whereClause }),
    ]);

    return NextResponse.json({
      success: true,
      data: matches,
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    });
  } catch (error) {
    console.error("Error fetching match history:", error);
    return formatErrorResponse(error);
  }
}
