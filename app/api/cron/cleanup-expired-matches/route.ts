import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * Cron job to cleanup expired matches
 * Runs daily at midnight (configured in vercel.json)
 */
export async function GET(request: Request) {
  // Verify cron secret to prevent unauthorized access
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Delete old passed matches (older than 30 days)
    const passedResult = await prisma.match.deleteMany({
      where: {
        status: "PASSED",
        updatedAt: {
          lt: thirtyDaysAgo,
        },
      },
    });

    // Delete old pending matches (older than 30 days - likely stale)
    const pendingResult = await prisma.match.deleteMany({
      where: {
        status: "PENDING",
        createdAt: {
          lt: thirtyDaysAgo,
        },
      },
    });

    return NextResponse.json({
      success: true,
      deleted: {
        passed: passedResult.count,
        stale: pendingResult.count,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Cleanup cron error:", error);
    return NextResponse.json(
      {
        error: "Cleanup failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
