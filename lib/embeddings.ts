/**
 * Vector Embedding System for HackMate
 *
 * This module handles:
 * - Profile text generation from user data
 * - OpenAI embedding generation
 * - Pinecone vector storage
 * - Embedding updates and synchronization
 */

import OpenAI from "openai";
import { Pinecone } from "@pinecone-database/pinecone";
import { prisma } from "./prisma";
import { createHash } from "crypto";

// ============================================
// TYPES
// ============================================

interface Skill {
  skillName: string;
  proficiency: string;
  yearsOfExp?: number | null;
}

interface Interest {
  interest: string;
}

interface UserWithEmbeddingData {
  id: string;
  bio?: string | null;
  location?: string | null;
  name?: string | null;
  lookingForTeam?: boolean;
  availableForHire?: boolean;
  skills: Skill[];
  interests: Interest[];
  embedding?: {
    skillsHash: string;
    interestsHash: string;
  } | null;
}

interface PineconeMetadata {
  userId: string;
  updatedAt: string;
  [key: string]: string | number | boolean;
}

// ============================================
// CONFIGURATION
// ============================================

let openaiClient: OpenAI | null = null;
let pineconeClient: Pinecone | null = null;

function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY is not configured");
    }
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openaiClient;
}

function getPineconeClient(): Pinecone {
  if (!pineconeClient) {
    if (!process.env.PINECONE_API_KEY) {
      throw new Error("PINECONE_API_KEY is not configured");
    }
    pineconeClient = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });
  }
  return pineconeClient;
}

const EMBEDDING_MODEL = "text-embedding-3-small";
const EMBEDDING_DIMENSION = 1536;
const PINECONE_INDEX_NAME = "hackmate-users";

// ============================================
// PROFILE TEXT GENERATION
// ============================================

export async function generateProfileText(userId: string): Promise<string> {
  const user = (await prisma.user.findUnique({
    where: { id: userId },
    include: {
      skills: true,
      interests: true,
    },
  })) as UserWithEmbeddingData | null;

  if (!user) {
    throw new Error(`User not found: ${userId}`);
  }

  const parts: string[] = [];

  if (user.bio) {
    parts.push(`Bio: ${user.bio}`);
  }

  if (user.location) {
    parts.push(`Location: ${user.location}`);
  }

  if (user.skills.length > 0) {
    const skillsText = user.skills
      .map((skill) => {
        const proficiency = skill.proficiency.toLowerCase();
        const experience = skill.yearsOfExp ? ` (${skill.yearsOfExp} years)` : "";
        return `${skill.skillName} (${proficiency}${experience})`;
      })
      .join(", ");
    parts.push(`Skills: ${skillsText}`);
  }

  if (user.interests.length > 0) {
    const interestsText = user.interests.map((interest) => interest.interest).join(", ");
    parts.push(`Interests: ${interestsText}`);
  }

  const preferences: string[] = [];
  if (user.lookingForTeam) preferences.push("looking for team");
  if (user.availableForHire) preferences.push("available for hire");
  if (preferences.length > 0) {
    parts.push(`Preferences: ${preferences.join(", ")}`);
  }

  return parts.join(". ");
}

export function generateDataHash(
  skills: Skill[],
  interests: Interest[]
): { skillsHash: string; interestsHash: string } {
  const skillsString = JSON.stringify(
    skills
      .map((s) => ({ name: s.skillName, level: s.proficiency, exp: s.yearsOfExp }))
      .sort((a, b) => a.name.localeCompare(b.name))
  );
  const interestsString = JSON.stringify(interests.map((i) => i.interest).sort());

  return {
    skillsHash: createHash("sha256").update(skillsString).digest("hex"),
    interestsHash: createHash("sha256").update(interestsString).digest("hex"),
  };
}

// ============================================
// OPENAI EMBEDDING GENERATION
// ============================================

export async function generateEmbedding(text: string): Promise<number[]> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  if (!text || text.trim().length === 0) {
    throw new Error("Cannot generate embedding for empty text");
  }

  try {
    const openai = getOpenAIClient();
    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: text,
      encoding_format: "float",
    });

    return response.data[0].embedding;
  } catch (error) {
    console.error("Error generating embedding:", error);
    throw new Error("Failed to generate embedding from OpenAI");
  }
}

export async function generateEmbeddingsBatch(texts: string[]): Promise<number[][]> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  if (texts.length === 0) return [];

  const validTexts = texts.filter((text) => text && text.trim().length > 0);

  if (validTexts.length === 0) {
    throw new Error("No valid texts to generate embeddings for");
  }

  try {
    const openai = getOpenAIClient();
    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: validTexts,
      encoding_format: "float",
    });

    return response.data.map((item) => item.embedding);
  } catch (error) {
    console.error("Error generating batch embeddings:", error);
    throw new Error("Failed to generate batch embeddings from OpenAI");
  }
}

// ============================================
// PINECONE VECTOR STORAGE
// ============================================

export async function storeEmbeddingInPinecone(
  userId: string,
  embedding: number[],
  metadata: Omit<PineconeMetadata, "userId" | "updatedAt"> = {}
): Promise<void> {
  if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX_HOST) {
    console.warn("Pinecone not configured, skipping vector storage");
    return;
  }

  try {
    const pinecone = getPineconeClient();
    const index = pinecone.index(PINECONE_INDEX_NAME, process.env.PINECONE_INDEX_HOST);

    await index.upsert({
      records: [
        {
          id: userId,
          values: embedding,
          metadata: {
            userId,
            updatedAt: new Date().toISOString(),
            ...metadata,
          },
        },
      ],
    });
  } catch (error) {
    console.error("Error storing embedding in Pinecone:", error);
    throw new Error("Failed to store embedding in Pinecone");
  }
}

export async function storeEmbeddingsBatchInPinecone(
  records: Array<{
    userId: string;
    embedding: number[];
    metadata?: Omit<PineconeMetadata, "userId" | "updatedAt">;
  }>
): Promise<void> {
  if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX_HOST) {
    console.warn("Pinecone not configured, skipping vector storage");
    return;
  }

  if (records.length === 0) return;

  try {
    const pinecone = getPineconeClient();
    const index = pinecone.index(PINECONE_INDEX_NAME, process.env.PINECONE_INDEX_HOST);

    const vectors = records.map((record) => ({
      id: record.userId,
      values: record.embedding,
      metadata: {
        userId: record.userId,
        updatedAt: new Date().toISOString(),
        ...record.metadata,
      },
    }));

    const batchSize = 100;
    for (let i = 0; i < vectors.length; i += batchSize) {
      const batch = vectors.slice(i, i + batchSize);
      await index.upsert({ records: batch });
    }
  } catch (error) {
    console.error("Error storing batch embeddings in Pinecone:", error);
    throw new Error("Failed to store batch embeddings in Pinecone");
  }
}

export async function deleteEmbeddingFromPinecone(userId: string): Promise<void> {
  if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX_HOST) {
    console.warn("Pinecone not configured, skipping vector deletion");
    return;
  }

  try {
    const pinecone = getPineconeClient();
    const index = pinecone.index(PINECONE_INDEX_NAME, process.env.PINECONE_INDEX_HOST);
    await index.deleteOne({ id: userId });
  } catch (error) {
    console.error("Error deleting embedding from Pinecone:", error);
    throw new Error("Failed to delete embedding from Pinecone");
  }
}

export async function querySimilarUsers(
  embedding: number[],
  topK: number = 10,
  filter?: Record<string, string | number | boolean>
): Promise<Array<{ userId: string; score: number; metadata: PineconeMetadata }>> {
  if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX_HOST) {
    throw new Error("Pinecone not configured");
  }

  try {
    const pinecone = getPineconeClient();
    const index = pinecone.index(PINECONE_INDEX_NAME, process.env.PINECONE_INDEX_HOST);

    const queryResponse = await index.query({
      vector: embedding,
      topK,
      includeMetadata: true,
      filter,
    });

    return queryResponse.matches.map((match) => ({
      userId: match.id,
      score: match.score ?? 0,
      metadata: (match.metadata as PineconeMetadata) ?? {},
    }));
  } catch (error) {
    console.error("Error querying similar users from Pinecone:", error);
    throw new Error("Failed to query similar users from Pinecone");
  }
}

// ============================================
// MAIN EMBEDDING OPERATIONS
// ============================================

export async function generateAndStoreUserEmbedding(userId: string): Promise<void> {
  try {
    const user = (await prisma.user.findUnique({
      where: { id: userId },
      include: {
        skills: true,
        interests: true,
      },
    })) as UserWithEmbeddingData | null;

    if (!user) {
      throw new Error(`User not found: ${userId}`);
    }

    const profileText = await generateProfileText(userId);

    if (!profileText || profileText.trim().length === 0) {
      console.warn(`User ${userId} has no profile data to generate embedding`);
      return;
    }

    const embedding = await generateEmbedding(profileText);
    const { skillsHash, interestsHash } = generateDataHash(user.skills, user.interests);

    await prisma.userEmbedding.upsert({
      where: { userId },
      create: {
        userId,
        embedding,
        embeddingModel: EMBEDDING_MODEL,
        dimension: EMBEDDING_DIMENSION,
        profileText,
        skillsHash,
        interestsHash,
      },
      update: {
        embedding,
        profileText,
        skillsHash,
        interestsHash,
        updatedAt: new Date(),
      },
    });

    await storeEmbeddingInPinecone(userId, embedding, {
      name: user.name ?? "",
      location: user.location ?? "",
      skillCount: user.skills.length,
      interestCount: user.interests.length,
    });

    console.log(`Successfully generated and stored embedding for user ${userId}`);
  } catch (error) {
    console.error(`Error generating embedding for user ${userId}:`, error);
    throw error;
  }
}

export async function needsEmbeddingUpdate(userId: string): Promise<boolean> {
  const user = (await prisma.user.findUnique({
    where: { id: userId },
    include: {
      skills: true,
      interests: true,
      embedding: true,
    },
  })) as UserWithEmbeddingData | null;

  if (!user) return false;
  if (!user.embedding) return true;

  const { skillsHash, interestsHash } = generateDataHash(user.skills, user.interests);

  return user.embedding.skillsHash !== skillsHash || user.embedding.interestsHash !== interestsHash;
}

export async function updateEmbeddingIfNeeded(userId: string): Promise<boolean> {
  const needsUpdate = await needsEmbeddingUpdate(userId);
  if (needsUpdate) {
    await generateAndStoreUserEmbedding(userId);
    return true;
  }
  return false;
}

// ============================================
// BATCH OPERATIONS
// ============================================

export async function batchProcessUserEmbeddings(
  userIds: string[],
  options: {
    batchSize?: number;
    onProgress?: (processed: number, total: number) => void;
  } = {}
): Promise<{ success: number; failed: number; errors: Array<{ userId: string; error: string }> }> {
  const { batchSize = 10, onProgress } = options;
  const results = {
    success: 0,
    failed: 0,
    errors: [] as Array<{ userId: string; error: string }>,
  };

  for (let i = 0; i < userIds.length; i += batchSize) {
    const batch = userIds.slice(i, i + batchSize);

    await Promise.allSettled(
      batch.map(async (userId) => {
        try {
          await generateAndStoreUserEmbedding(userId);
          results.success++;
        } catch (error) {
          results.failed++;
          results.errors.push({
            userId,
            error: error instanceof Error ? error.message : "Unknown error",
          });
        }
      })
    );

    if (onProgress) {
      onProgress(Math.min(i + batchSize, userIds.length), userIds.length);
    }
  }

  return results;
}

export async function processAllUserEmbeddings(options?: {
  batchSize?: number;
  onProgress?: (processed: number, total: number) => void;
}): Promise<{ success: number; failed: number; errors: Array<{ userId: string; error: string }> }> {
  const users = (await prisma.user.findMany({ select: { id: true } })) as Array<{ id: string }>;
  const userIds = users.map((user) => user.id);
  console.log(`Processing embeddings for ${userIds.length} users...`);
  return batchProcessUserEmbeddings(userIds, options);
}
