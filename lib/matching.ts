/**
 * AI Matching Algorithm Core for HackMate
 *
 * This module implements the core matching algorithm that:
 * - Calculates cosine similarity between user embeddings
 * - Detects skill complementarity
 * - Balances experience levels
 * - Provides multi-factor scoring (skills, interests, location, experience)
 * - Generates human-readable match explanations
 * - Optimized for performance with caching and batch operations
 */

import { prisma } from "./prisma";
import { querySimilarUsers } from "./embeddings";

// ============================================
// TYPES & INTERFACES
// ============================================

export interface MatchScore {
  userId: string;
  totalScore: number;
  breakdown: {
    vectorSimilarity: number; // 40% - Cosine similarity from embeddings
    skillComplementarity: number; // 30% - How well skills complement
    experienceBalance: number; // 20% - Experience level compatibility
    locationProximity: number; // 10% - Geographic proximity
  };
  explanation: string[];
  confidence: "high" | "medium" | "low";
}

export interface UserMatchProfile {
  userId: string;
  name: string;
  skills: Array<{ skillName: string; proficiency: string; yearsOfExp: number | null }>;
  interests: string[];
  location: string | null;
  embedding: number[];
  lookingForTeam: boolean;
  availableForHire: boolean;
}

export interface MatchFilters {
  minScore?: number;
  maxResults?: number;
  requiredSkills?: string[];
  excludeUserIds?: string[];
  locationRadius?: number; // in km
  experienceLevelRange?: { min: number; max: number };
}

// ============================================
// CONSTANTS & CONFIGURATION
// ============================================

const WEIGHTS = {
  VECTOR_SIMILARITY: 0.4,
  SKILL_COMPLEMENTARITY: 0.3,
  EXPERIENCE_BALANCE: 0.2,
  LOCATION_PROXIMITY: 0.1,
};

const SKILL_LEVELS = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4,
};

const CONFIDENCE_THRESHOLDS = {
  HIGH: 0.75,
  MEDIUM: 0.5,
};

// ============================================
// CORE MATHEMATICAL FUNCTIONS
// ============================================

/**
 * Calculate cosine similarity between two vectors
 * Returns a value between -1 and 1, where 1 means identical vectors
 */
export function cosineSimilarity(vectorA: number[], vectorB: number[]): number {
  if (vectorA.length !== vectorB.length) {
    throw new Error("Vectors must have the same dimension");
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < vectorA.length; i++) {
    dotProduct += vectorA[i] * vectorB[i];
    magnitudeA += vectorA[i] * vectorA[i];
    magnitudeB += vectorB[i] * vectorB[i];
  }

  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);

  if (magnitudeA === 0 || magnitudeB === 0) {
    return 0;
  }

  return dotProduct / (magnitudeA * magnitudeB);
}

/**
 * Calculate Euclidean distance between two vectors
 * Used for additional similarity metrics
 */
export function euclideanDistance(vectorA: number[], vectorB: number[]): number {
  if (vectorA.length !== vectorB.length) {
    throw new Error("Vectors must have the same dimension");
  }

  let sum = 0;
  for (let i = 0; i < vectorA.length; i++) {
    const diff = vectorA[i] - vectorB[i];
    sum += diff * diff;
  }

  return Math.sqrt(sum);
}

/**
 * Normalize a score to 0-1 range
 */
function normalizeScore(score: number, min: number = -1, max: number = 1): number {
  return Math.max(0, Math.min(1, (score - min) / (max - min)));
}

// ============================================
// SKILL ANALYSIS FUNCTIONS
// ============================================

/**
 * Calculate skill complementarity score
 * Higher score when users have complementary (different but related) skills
 */
export function calculateSkillComplementarity(
  userASkills: Array<{ skillName: string; proficiency: string; yearsOfExp: number | null }>,
  userBSkills: Array<{ skillName: string; proficiency: string; yearsOfExp: number | null }>
): number {
  if (userASkills.length === 0 || userBSkills.length === 0) {
    return 0;
  }

  const skillsA = new Set(userASkills.map((s) => s.skillName.toLowerCase()));
  const skillsB = new Set(userBSkills.map((s) => s.skillName.toLowerCase()));

  // Calculate overlap and unique skills
  const overlap = new Set(Array.from(skillsA).filter((s) => skillsB.has(s)));
  const uniqueA = new Set(Array.from(skillsA).filter((s) => !skillsB.has(s)));
  const uniqueB = new Set(Array.from(skillsB).filter((s) => !skillsA.has(s)));

  const totalSkills = skillsA.size + skillsB.size;
  const overlapRatio = overlap.size / Math.min(skillsA.size, skillsB.size);
  const uniqueRatio = (uniqueA.size + uniqueB.size) / totalSkills;

  // Ideal complementarity: some overlap (30-50%) + many unique skills
  // Too much overlap = redundant, too little = unrelated
  let complementarityScore = 0;

  // Reward moderate overlap (indicates related domains)
  if (overlapRatio >= 0.2 && overlapRatio <= 0.5) {
    complementarityScore += 0.4;
  } else if (overlapRatio > 0.5) {
    complementarityScore += 0.2; // Penalize too much overlap
  } else {
    complementarityScore += 0.1; // Penalize too little overlap
  }

  // Reward unique skills (complementary expertise)
  complementarityScore += uniqueRatio * 0.6;

  return Math.min(1, complementarityScore);
}

/**
 * Calculate experience level balance score
 * Balanced teams have mix of experience levels
 */
export function calculateExperienceBalance(
  userASkills: Array<{ skillName: string; proficiency: string; yearsOfExp: number | null }>,
  userBSkills: Array<{ skillName: string; proficiency: string; yearsOfExp: number | null }>
): number {
  // Calculate average experience and proficiency for each user
  const getAverageExp = (skills: typeof userASkills) => {
    const expValues = skills.map((s) => s.yearsOfExp || 0).filter((exp) => exp > 0);
    return expValues.length > 0
      ? expValues.reduce((sum, exp) => sum + exp, 0) / expValues.length
      : 0;
  };

  const getAverageProficiency = (skills: typeof userASkills) => {
    const profValues = skills.map(
      (s) => SKILL_LEVELS[s.proficiency as keyof typeof SKILL_LEVELS] || 1
    );
    return profValues.reduce((sum, val) => sum + val, 0) / profValues.length;
  };

  const expA = getAverageExp(userASkills);
  const expB = getAverageExp(userBSkills);
  const profA = getAverageProficiency(userASkills);
  const profB = getAverageProficiency(userBSkills);

  // Calculate balance scores
  const expDiff = Math.abs(expA - expB);
  const profDiff = Math.abs(profA - profB);

  // Ideal: moderate difference (mentorship opportunity) but not too extreme
  let balanceScore = 0;

  // Experience balance (0-10 years difference is good)
  if (expDiff <= 2) {
    balanceScore += 0.3; // Similar experience
  } else if (expDiff <= 5) {
    balanceScore += 0.5; // Good mentorship potential
  } else if (expDiff <= 10) {
    balanceScore += 0.3; // Acceptable difference
  } else {
    balanceScore += 0.1; // Too much difference
  }

  // Proficiency balance (1-2 levels difference is ideal)
  if (profDiff <= 1) {
    balanceScore += 0.3; // Similar level
  } else if (profDiff <= 2) {
    balanceScore += 0.5; // Good complementarity
  } else {
    balanceScore += 0.2; // Too different
  }

  return Math.min(1, balanceScore);
}

/**
 * Calculate location proximity score using Haversine formula
 */
export function calculateLocationProximity(
  locationA: string | null,
  locationB: string | null
): number {
  // If either location is missing, return neutral score
  if (!locationA || !locationB) {
    return 0.5;
  }

  // Trim and normalize whitespace
  const normalizedA = locationA.trim().toLowerCase();
  const normalizedB = locationB.trim().toLowerCase();

  // Exact match
  if (normalizedA === normalizedB) {
    return 1.0;
  }

  // Check for city/country matches (simple string matching)
  const partsA = normalizedA.split(",").map((s) => s.trim());
  const partsB = normalizedB.split(",").map((s) => s.trim());

  // Check if any part matches (city, state, or country)
  const hasMatch = partsA.some((partA) => partsB.some((partB) => partA === partB));

  if (hasMatch) {
    return 0.7; // Same region
  }

  // For more accurate distance calculation, you would need geocoding
  // For now, return a neutral score for different locations
  return 0.3;
}

// ============================================
// MATCH EXPLANATION GENERATION
// ============================================

/**
 * Generate human-readable explanation for a match
 */
export function generateMatchExplanation(
  userA: UserMatchProfile,
  userB: UserMatchProfile,
  scores: MatchScore["breakdown"]
): string[] {
  const explanations: string[] = [];

  // Vector similarity explanation
  if (scores.vectorSimilarity > 0.8) {
    explanations.push("🎯 Highly compatible profiles based on overall skills and interests");
  } else if (scores.vectorSimilarity > 0.6) {
    explanations.push("✅ Good profile compatibility");
  }

  // Skill complementarity explanation
  const skillsA = new Set(userA.skills.map((s) => s.skillName.toLowerCase()));
  const skillsB = new Set(userB.skills.map((s) => s.skillName.toLowerCase()));
  const commonSkills = Array.from(skillsA).filter((s) => skillsB.has(s));
  const uniqueSkillsA = Array.from(skillsA).filter((s) => !skillsB.has(s));
  const uniqueSkillsB = Array.from(skillsB).filter((s) => !skillsA.has(s));

  if (commonSkills.length > 0) {
    explanations.push(
      `🤝 Share ${commonSkills.length} common skill(s): ${commonSkills.slice(0, 3).join(", ")}`
    );
  }

  if (uniqueSkillsA.length > 0 && uniqueSkillsB.length > 0) {
    explanations.push(
      `💡 Complementary skills: ${userA.name} brings ${uniqueSkillsA.slice(0, 2).join(", ")} while ${userB.name} offers ${uniqueSkillsB.slice(0, 2).join(", ")}`
    );
  }

  // Experience level explanation
  const avgExpA =
    userA.skills.reduce((sum, s) => sum + (s.yearsOfExp || 0), 0) / userA.skills.length;
  const avgExpB =
    userB.skills.reduce((sum, s) => sum + (s.yearsOfExp || 0), 0) / userB.skills.length;
  const expDiff = Math.abs(avgExpA - avgExpB);

  if (expDiff <= 2) {
    explanations.push("⚖️ Similar experience levels - great for peer collaboration");
  } else if (expDiff <= 5) {
    explanations.push("📚 Good mentorship potential with complementary experience levels");
  }

  // Location explanation
  if (userA.location && userB.location) {
    if (userA.location.toLowerCase() === userB.location.toLowerCase()) {
      explanations.push(`📍 Both located in ${userA.location}`);
    } else if (scores.locationProximity > 0.6) {
      explanations.push("🌍 Located in nearby regions");
    }
  }

  // Interest overlap
  const interestsA = new Set(userA.interests.map((i) => i.toLowerCase()));
  const interestsB = new Set(userB.interests.map((i) => i.toLowerCase()));
  const commonInterests = Array.from(interestsA).filter((i) => interestsB.has(i));

  if (commonInterests.length > 0) {
    explanations.push(
      `❤️ Share ${commonInterests.length} common interest(s): ${commonInterests.slice(0, 3).join(", ")}`
    );
  }

  return explanations;
}

// ============================================
// MAIN MATCHING FUNCTIONS
// ============================================

/**
 * Calculate comprehensive match score between two users
 */
export async function calculateMatchScore(userAId: string, userBId: string): Promise<MatchScore> {
  // Fetch both user profiles with all necessary data
  const [userA, userB] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userAId },
      include: {
        skills: true,
        interests: true,
        embedding: true,
      },
    }),
    prisma.user.findUnique({
      where: { id: userBId },
      include: {
        skills: true,
        interests: true,
        embedding: true,
      },
    }),
  ]);

  if (!userA || !userB) {
    throw new Error("One or both users not found");
  }

  if (!userA.embedding || !userB.embedding) {
    throw new Error("One or both users missing embeddings");
  }

  // Calculate individual score components
  const vectorSimilarity = cosineSimilarity(userA.embedding.embedding, userB.embedding.embedding);

  const skillComplementarity = calculateSkillComplementarity(userA.skills, userB.skills);

  const experienceBalance = calculateExperienceBalance(userA.skills, userB.skills);

  const locationProximity = calculateLocationProximity(userA.location, userB.location);

  // Normalize vector similarity from [-1, 1] to [0, 1]
  const normalizedVectorSim = normalizeScore(vectorSimilarity);

  // Calculate weighted total score
  const totalScore =
    normalizedVectorSim * WEIGHTS.VECTOR_SIMILARITY +
    skillComplementarity * WEIGHTS.SKILL_COMPLEMENTARITY +
    experienceBalance * WEIGHTS.EXPERIENCE_BALANCE +
    locationProximity * WEIGHTS.LOCATION_PROXIMITY;

  // Determine confidence level
  let confidence: "high" | "medium" | "low";
  if (totalScore >= CONFIDENCE_THRESHOLDS.HIGH) {
    confidence = "high";
  } else if (totalScore >= CONFIDENCE_THRESHOLDS.MEDIUM) {
    confidence = "medium";
  } else {
    confidence = "low";
  }

  // Generate match profile for explanation
  const profileA: UserMatchProfile = {
    userId: userA.id,
    name: userA.name || "User",
    skills: userA.skills,
    interests: userA.interests.map((i) => i.interest),
    location: userA.location,
    embedding: userA.embedding.embedding,
    lookingForTeam: userA.lookingForTeam,
    availableForHire: userA.availableForHire,
  };

  const profileB: UserMatchProfile = {
    userId: userB.id,
    name: userB.name || "User",
    skills: userB.skills,
    interests: userB.interests.map((i) => i.interest),
    location: userB.location,
    embedding: userB.embedding.embedding,
    lookingForTeam: userB.lookingForTeam,
    availableForHire: userB.availableForHire,
  };

  const breakdown = {
    vectorSimilarity: normalizedVectorSim,
    skillComplementarity,
    experienceBalance,
    locationProximity,
  };

  const explanation = generateMatchExplanation(profileA, profileB, breakdown);

  return {
    userId: userBId,
    totalScore,
    breakdown,
    explanation,
    confidence,
  };
}

/**
 * Find best matches for a user
 * Only matches with users who have completed their profiles (profileCompleted = true)
 */
export async function findMatches(
  userId: string,
  filters: MatchFilters = {}
): Promise<MatchScore[]> {
  const { minScore = 0.5, maxResults = 10, excludeUserIds = [], requiredSkills = [] } = filters;

  // Get user's embedding
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      embedding: true,
      skills: true,
    },
  });

  if (!user || !user.embedding) {
    throw new Error("User or embedding not found");
  }

  // Only match with users who have completed their profiles
  if (!user.profileCompleted) {
    throw new Error("Please complete your profile before finding matches");
  }

  // Query similar users from Pinecone (vector similarity)
  const similarUsers = await querySimilarUsers(
    user.embedding.embedding,
    maxResults * 3 // Get more candidates for filtering
  );

  // Filter out excluded users, self, and users without completed profiles
  const candidateIds = similarUsers
    .map((u) => u.userId)
    .filter((id) => id !== userId && !excludeUserIds.includes(id));

  // Filter to only include users with completed profiles
  const completedProfileUsers = await prisma.user.findMany({
    where: {
      id: { in: candidateIds },
      profileCompleted: true,
      lookingForTeam: true, // Only match with users looking for teams
    },
    select: { id: true },
  });

  const validCandidateIds = completedProfileUsers.map((u) => u.id);

  // Calculate comprehensive scores for all valid candidates
  const matchScores = await Promise.all(
    validCandidateIds.map((candidateId) => calculateMatchScore(userId, candidateId))
  );

  // Filter by required skills if specified
  let filteredMatches = matchScores;
  if (requiredSkills.length > 0) {
    const usersWithSkills = await prisma.user.findMany({
      where: {
        id: { in: validCandidateIds },
        skills: {
          some: {
            skillName: { in: requiredSkills, mode: "insensitive" },
          },
        },
      },
      select: { id: true },
    });

    const validUserIds = new Set(usersWithSkills.map((u) => u.id));
    filteredMatches = matchScores.filter((m) => validUserIds.has(m.userId));
  }

  // Filter by minimum score and sort
  const finalMatches = filteredMatches
    .filter((match) => match.totalScore >= minScore)
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, maxResults);

  return finalMatches;
}

/**
 * Find matches for multiple users in batch (optimized)
 */
export async function findMatchesBatch(
  userIds: string[],
  filters: MatchFilters = {}
): Promise<Map<string, MatchScore[]>> {
  const results = new Map<string, MatchScore[]>();

  // Process in parallel with concurrency limit
  const batchSize = 5;
  for (let i = 0; i < userIds.length; i += batchSize) {
    const batch = userIds.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map(async (userId) => {
        try {
          const matches = await findMatches(userId, filters);
          return { userId, matches };
        } catch (error) {
          console.error(`Error finding matches for user ${userId}:`, error);
          return { userId, matches: [] };
        }
      })
    );

    batchResults.forEach(({ userId, matches }) => {
      results.set(userId, matches);
    });
  }

  return results;
}

/**
 * Save match to database
 */
export async function saveMatch(
  userId: string,
  matchedUserId: string,
  score: MatchScore
): Promise<void> {
  await prisma.match.create({
    data: {
      userId,
      matchedUserId,
      score: score.totalScore,
      vectorSimilarity: score.breakdown.vectorSimilarity,
      skillComplementarity: score.breakdown.skillComplementarity,
      experienceBalance: score.breakdown.experienceBalance,
      locationProximity: score.breakdown.locationProximity,
      explanation: score.explanation,
      confidence: score.confidence,
    },
  });
}

/**
 * Get cached matches for a user
 */
export async function getCachedMatches(userId: string, limit: number = 10): Promise<MatchScore[]> {
  const matches = await prisma.match.findMany({
    where: { userId },
    orderBy: { score: "desc" },
    take: limit,
    include: {
      matchedUser: {
        select: {
          id: true,
          name: true,
          avatar: true,
          location: true,
        },
      },
    },
  });

  return matches.map((match) => ({
    userId: match.matchedUserId,
    totalScore: match.score,
    breakdown: {
      vectorSimilarity: match.vectorSimilarity,
      skillComplementarity: match.skillComplementarity,
      experienceBalance: match.experienceBalance,
      locationProximity: match.locationProximity,
    },
    explanation: match.explanation,
    confidence: match.confidence as "high" | "medium" | "low",
  }));
}

/**
 * Refresh matches for a user (recalculate and cache)
 */
export async function refreshMatches(
  userId: string,
  filters: MatchFilters = {}
): Promise<MatchScore[]> {
  // Delete old matches
  await prisma.match.deleteMany({
    where: { userId },
  });

  // Find new matches
  const matches = await findMatches(userId, filters);

  // Save to database
  await Promise.all(matches.map((match) => saveMatch(userId, match.userId, match)));

  return matches;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Get match statistics for a user
 */
export async function getMatchStatistics(userId: string): Promise<{
  totalMatches: number;
  highConfidenceMatches: number;
  averageScore: number;
  topSkills: string[];
}> {
  const matches = await prisma.match.findMany({
    where: { userId },
  });

  const highConfidenceMatches = matches.filter((m) => m.confidence === "high").length;
  const averageScore =
    matches.length > 0 ? matches.reduce((sum, m) => sum + m.score, 0) / matches.length : 0;

  // Get top skills from matched users
  const matchedUserIds = matches.map((m) => m.matchedUserId);
  const skills = await prisma.userSkill.groupBy({
    by: ["skillName"],
    where: {
      userId: { in: matchedUserIds },
    },
    _count: {
      skillName: true,
    },
    orderBy: {
      _count: {
        skillName: "desc",
      },
    },
    take: 5,
  });

  return {
    totalMatches: matches.length,
    highConfidenceMatches,
    averageScore,
    topSkills: skills.map((s) => s.skillName),
  };
}

// Made with ❤️ by Bob
