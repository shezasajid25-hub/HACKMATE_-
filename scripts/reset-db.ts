import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const directUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;

if (!directUrl) {
  console.error("❌ DIRECT_URL or DATABASE_URL environment variable is required");
  process.exit(1);
}

// Temporarily override DATABASE_URL for this script
process.env.DATABASE_URL = directUrl;

const prisma = new PrismaClient();

async function resetDatabase() {
  try {
    console.log("🗑️  Dropping all tables and types...");

    // Drop all tables
    await prisma?.$executeRawUnsafe(`
      DROP SCHEMA public CASCADE;
      CREATE SCHEMA public;
      GRANT ALL ON SCHEMA public TO postgres;
      GRANT ALL ON SCHEMA public TO public;
    `);

    console.log("✅ Database reset successfully!");
    console.log("📝 Now run: npx prisma db push");
  } catch (error) {
    console.error("❌ Error resetting database:", error);
    process.exit(1);
  } finally {
    await prisma?.$disconnect();
  }
}

resetDatabase();
