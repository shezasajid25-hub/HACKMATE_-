/**
 * Match Analytics API Routes
 * Provide insights and statistics about matches
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { getMatchStatistics } from "@/lib/matching";
import { UnauthorizedError, NotFoundError, formatErrorResponse } from "@/lib/api-error";

/**
 * GET /api/matches/analytics
 * Get match analytics and insights for the authenticated user
 */
export async function GET() {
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

    // Get match statistics
    const stats = await getMatchStatistics(dbUser.id);

    // Get status breakdown
    const statusBreakdown = await prisma.match.groupBy({
      by: ["status"],
      where: { userId: dbUser.id },
      _count: {
        status: true,
      },
    });

    // Get confidence breakdown
    const confidenceBreakdown = await prisma.match.groupBy({
      by: ["confidence"],
      where: { userId: dbUser.id },
      _count: {
        confidence: true,
      },
    });

    // Get recent matches (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentMatches = await prisma.match.count({
      where: {
        userId: dbUser.id,
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
    });

    // Get connected matches
    const connectedMatches = await prisma.match.count({
      where: {
        userId: dbUser.id,
        status: "CONNECTED",
      },
    });

    // Calculate match rate (connected / total)
    const matchRate = stats.totalMatches > 0 ? (connectedMatches / stats.totalMatches) * 100 : 0;

    // Get top matched locations
    const topLocations = await prisma.match.findMany({
      where: {
        userId: dbUser.id,
        matchedUser: {
          location: {
            not: null,
          },
        },
      },
      select: {
        matchedUser: {
          select: {
            location: true,
          },
        },
      },
      take: 100,
    });

    const locationCounts = topLocations.reduce(
      (acc, match) => {
        const location = match.matchedUser.location;
        if (location) {
          acc[location] = (acc[location] || 0) + 1;
        }
        return acc;
      },
      {} as Record<string, number>
    );

    const topLocationsList = Object.entries(locationCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([location, count]) => ({ location, count }));

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalMatches: stats.totalMatches,
          highConfidenceMatches: stats.highConfidenceMatches,
          averageScore: Math.round(stats.averageScore * 100) / 100,
          connectedMatches,
          matchRate: Math.round(matchRate * 100) / 100,
          recentMatches,
        },
        statusBreakdown: statusBreakdown.map((item) => ({
          status: item.status,
          count: item._count.status,
        })),
        confidenceBreakdown: confidenceBreakdown.map((item) => ({
          confidence: item.confidence,
          count: item._count.confidence,
        })),
        topSkills: stats.topSkills,
        topLocations: topLocationsList,
      },
    });
  } catch (error) {
    console.error("Error fetching match analytics:", error);
    return formatErrorResponse(error);
  }
}
