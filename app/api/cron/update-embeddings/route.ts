import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateEmbedding } from "@/lib/embeddings";
import crypto from "crypto";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // 5 minutes for long-running task

/**
 * Cron job to update user embeddings
 * Runs every 6 hours (configured in vercel.json)
 * Updates embeddings for users who have modified their profiles
 */
export async function GET(request: Request) {
  // Verify cron secret to prevent unauthorized access
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Find users without embeddings or with outdated embeddings
    const usersToUpdate = await prisma.user.findMany({
      where: {
        embedding: null,
      },
      include: {
        skills: true,
        interests: true,
      },
      take: 50, // Process 50 users at a time to avoid timeout
    });

    const results = {
      processed: 0,
      updated: 0,
      created: 0,
      failed: 0,
      errors: [] as string[],
    };

    for (const user of usersToUpdate) {
      try {
        // Generate embedding text from user profile
        const embeddingText = [
          user.bio || "",
          user.skills
            .map(
              (s: { skillName: string; proficiency: string }) => `${s.skillName} (${s.proficiency})`
            )
            .join(", "),
          user.interests.map((i: { interest: string }) => i.interest).join(", "),
        ]
          .filter(Boolean)
          .join(" | ");

        if (!embeddingText.trim()) {
          continue; // Skip users with no content
        }

        // Generate embedding vector
        const vector = await generateEmbedding(embeddingText);

        // Create hashes for change detection
        const skillsHash = crypto
          .createHash("md5")
          .update(JSON.stringify(user.skills))
          .digest("hex");
        const interestsHash = crypto
          .createHash("md5")
          .update(JSON.stringify(user.interests))
          .digest("hex");

        // Create embedding
        await prisma.userEmbedding.create({
          data: {
            userId: user.id,
            embedding: vector,
            profileText: embeddingText,
            skillsHash,
            interestsHash,
          },
        });
        results.created++;

        results.processed++;
      } catch (error) {
        results.failed++;
        results.errors.push(
          `User ${user.id}: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    }

    return NextResponse.json({
      success: true,
      results,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Embedding update cron error:", error);
    return NextResponse.json(
      {
        error: "Embedding update failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
