/**
 * Batch Processing Script for User Embeddings
 *
 * This script generates embeddings for all users in the database.
 * It can be run manually or scheduled as a cron job.
 *
 * Usage:
 *   npm run embeddings:generate
 *   npm run embeddings:generate -- --force  (regenerate all)
 *   npm run embeddings:generate -- --user-id=<userId>  (single user)
 */

// Load environment variables first
import "dotenv/config";

import { processAllUserEmbeddings, generateAndStoreUserEmbedding } from "../lib/embeddings";
import { prisma } from "../lib/prisma";

// Parse command line arguments
const args = process.argv.slice(2);
const forceRegenerate = args.includes("--force");
const userIdArg = args.find((arg) => arg.startsWith("--user-id="));
const specificUserId = userIdArg ? userIdArg.split("=")[1] : null;

async function main() {
  console.log("🚀 Starting embedding generation process...\n");

  // Check environment variables
  if (!process.env.OPENAI_API_KEY) {
    console.error("❌ Error: OPENAI_API_KEY is not configured");
    console.error("Please add your OpenAI API key to .env file");
    process.exit(1);
  }

  if (!process.env.PINECONE_API_KEY) {
    console.warn("⚠️  Warning: PINECONE_API_KEY is not configured");
    console.warn("Embeddings will be stored in database only, not in Pinecone vector store\n");
  }

  try {
    // Process single user if specified
    if (specificUserId) {
      console.log(`Processing single user: ${specificUserId}\n`);
      await generateAndStoreUserEmbedding(specificUserId);
      console.log("\n✅ Successfully generated embedding for user");
      return;
    }

    // Get user count
    const totalUsers = await prisma.user.count();
    console.log(`Found ${totalUsers} users in database\n`);

    if (totalUsers === 0) {
      console.log("No users found. Nothing to process.");
      return;
    }

    // Filter users if not forcing regeneration
    let userIds: string[];

    if (forceRegenerate) {
      console.log("🔄 Force regeneration enabled - processing all users\n");
      const users = await prisma.user.findMany({
        select: { id: true },
      });
      userIds = users.map((u) => u.id);
    } else {
      console.log("🔍 Checking which users need embedding updates...\n");

      // Get users without embeddings or with outdated embeddings
      const usersWithoutEmbeddings = await prisma.user.findMany({
        where: {
          embedding: null,
        },
        select: { id: true },
      });

      console.log(`- ${usersWithoutEmbeddings.length} users without embeddings`);

      userIds = usersWithoutEmbeddings.map((u) => u.id);

      if (userIds.length === 0) {
        console.log("\n✅ All users already have embeddings!");
        console.log("Use --force flag to regenerate all embeddings");
        return;
      }
    }

    console.log(`\n📊 Processing ${userIds.length} users...\n`);

    // Process embeddings with progress tracking
    const _processed = 0;
    const startTime = Date.now();

    const results = await processAllUserEmbeddings({
      batchSize: 5, // Process 5 users at a time to avoid rate limits
      onProgress: (current, total) => {
        processed = current;
        const percentage = Math.round((current / total) * 100);
        const elapsed = Math.round((Date.now() - startTime) / 1000);
        const rate = current / elapsed;
        const remaining = Math.round((total - current) / rate);

        process.stdout.write(
          `\r⏳ Progress: ${current}/${total} (${percentage}%) | ` +
            `Elapsed: ${elapsed}s | Remaining: ~${remaining}s`
        );
      },
    });

    const totalTime = Math.round((Date.now() - startTime) / 1000);

    console.log("\n\n📈 Results:");
    console.log(`✅ Successfully processed: ${results.success}`);
    console.log(`❌ Failed: ${results.failed}`);
    console.log(`⏱️  Total time: ${totalTime}s`);
    console.log(`📊 Average: ${(totalTime / userIds.length).toFixed(2)}s per user`);

    if (results.errors.length > 0) {
      console.log("\n❌ Errors:");
      results.errors.forEach(({ userId, error }) => {
        console.log(`  - User ${userId}: ${error}`);
      });
    }

    console.log("\n✅ Embedding generation complete!");
  } catch (error) {
    console.error("\n❌ Fatal error:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
main()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("Unhandled error:", error);
    process.exit(1);
  });
