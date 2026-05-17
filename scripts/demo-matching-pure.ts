/**
 * Pure Function Demonstration of Matching Algorithm
 * Shows core algorithm without any dependencies
 */

// Copy of pure functions from matching.ts
function cosineSimilarity(vectorA: number[], vectorB: number[]): number {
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

function calculateSkillComplementarity(
  userASkills: Array<{ skillName: string; proficiency: string; yearsOfExp: number | null }>,
  userBSkills: Array<{ skillName: string; proficiency: string; yearsOfExp: number | null }>
): number {
  if (userASkills.length === 0 || userBSkills.length === 0) {
    return 0;
  }

  const skillsA = new Set(userASkills.map((s) => s.skillName.toLowerCase()));
  const skillsB = new Set(userBSkills.map((s) => s.skillName.toLowerCase()));

  const overlap = new Set(Array.from(skillsA).filter((s) => skillsB.has(s)));
  const uniqueA = new Set(Array.from(skillsA).filter((s) => !skillsB.has(s)));
  const uniqueB = new Set(Array.from(skillsB).filter((s) => !skillsA.has(s)));

  const totalSkills = skillsA.size + skillsB.size;
  const overlapRatio = overlap.size / Math.min(skillsA.size, skillsB.size);
  const uniqueRatio = (uniqueA.size + uniqueB.size) / totalSkills;

  let complementarityScore = 0;

  if (overlapRatio >= 0.2 && overlapRatio <= 0.5) {
    complementarityScore += 0.4;
  } else if (overlapRatio > 0.5) {
    complementarityScore += 0.2;
  } else {
    complementarityScore += 0.1;
  }

  complementarityScore += uniqueRatio * 0.6;

  return Math.min(1, complementarityScore);
}

const SKILL_LEVELS = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4,
};

function calculateExperienceBalance(
  userASkills: Array<{ skillName: string; proficiency: string; yearsOfExp: number | null }>,
  userBSkills: Array<{ skillName: string; proficiency: string; yearsOfExp: number | null }>
): number {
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

  const expDiff = Math.abs(expA - expB);
  const profDiff = Math.abs(profA - profB);

  let balanceScore = 0;

  if (expDiff <= 2) {
    balanceScore += 0.3;
  } else if (expDiff <= 5) {
    balanceScore += 0.5;
  } else if (expDiff <= 10) {
    balanceScore += 0.3;
  } else {
    balanceScore += 0.1;
  }

  if (profDiff <= 1) {
    balanceScore += 0.3;
  } else if (profDiff <= 2) {
    balanceScore += 0.5;
  } else {
    balanceScore += 0.2;
  }

  return Math.min(1, balanceScore);
}

function calculateLocationProximity(locationA: string | null, locationB: string | null): number {
  if (!locationA || !locationB) {
    return 0.5;
  }

  if (locationA.toLowerCase() === locationB.toLowerCase()) {
    return 1.0;
  }

  const partsA = locationA
    .toLowerCase()
    .split(",")
    .map((s) => s.trim());
  const partsB = locationB
    .toLowerCase()
    .split(",")
    .map((s) => s.trim());

  const hasMatch = partsA.some((partA) => partsB.some((partB) => partA === partB));

  if (hasMatch) {
    return 0.7;
  }

  return 0.3;
}

// ============================================
// DEMO EXECUTION
// ============================================

console.log("🎯 HackMate Matching Algorithm Demo\n");
console.log("=".repeat(60));

// 1. COSINE SIMILARITY
console.log("\n📊 1. COSINE SIMILARITY CALCULATION");
console.log("-".repeat(60));

const embedding1 = [0.8, 0.6, 0.4, 0.2, 0.1];
const embedding2 = [0.7, 0.5, 0.5, 0.3, 0.2];
const similarity = cosineSimilarity(embedding1, embedding2);

console.log("User A Embedding:", embedding1);
console.log("User B Embedding:", embedding2);
console.log(`Cosine Similarity: ${similarity.toFixed(4)} (${(similarity * 100).toFixed(1)}%)`);

// 2. SKILL COMPLEMENTARITY
console.log("\n🤝 2. SKILL COMPLEMENTARITY ANALYSIS");
console.log("-".repeat(60));

const aliceSkills = [
  { skillName: "React", proficiency: "EXPERT", yearsOfExp: 5 },
  { skillName: "TypeScript", proficiency: "ADVANCED", yearsOfExp: 4 },
  { skillName: "CSS", proficiency: "ADVANCED", yearsOfExp: 5 },
];

const bobSkills = [
  { skillName: "Node.js", proficiency: "EXPERT", yearsOfExp: 5 },
  { skillName: "PostgreSQL", proficiency: "ADVANCED", yearsOfExp: 3 },
  { skillName: "React", proficiency: "INTERMEDIATE", yearsOfExp: 2 },
];

const skillScore = calculateSkillComplementarity(aliceSkills, bobSkills);

console.log("Alice Skills:", aliceSkills.map((s) => s.skillName).join(", "));
console.log("Bob Skills:", bobSkills.map((s) => s.skillName).join(", "));
console.log(`Complementarity Score: ${skillScore.toFixed(4)} (${(skillScore * 100).toFixed(1)}%)`);

// 3. EXPERIENCE BALANCE
console.log("\n⚖️  3. EXPERIENCE LEVEL BALANCE");
console.log("-".repeat(60));

const expScore = calculateExperienceBalance(aliceSkills, bobSkills);

const aliceAvgExp =
  aliceSkills.reduce((sum, s) => sum + (s.yearsOfExp || 0), 0) / aliceSkills.length;
const bobAvgExp = bobSkills.reduce((sum, s) => sum + (s.yearsOfExp || 0), 0) / bobSkills.length;

console.log(`Alice Average Experience: ${aliceAvgExp.toFixed(1)} years`);
console.log(`Bob Average Experience: ${bobAvgExp.toFixed(1)} years`);
console.log(`Balance Score: ${expScore.toFixed(4)} (${(expScore * 100).toFixed(1)}%)`);

// 4. LOCATION PROXIMITY
console.log("\n📍 4. LOCATION PROXIMITY");
console.log("-".repeat(60));

const locations: Array<[string | null, string | null]> = [
  ["San Francisco, CA", "San Francisco, CA"],
  ["San Francisco, CA", "Oakland, CA"],
  ["New York, NY", "Tokyo, Japan"],
  [null, "San Francisco, CA"],
];

locations.forEach(([loc1, loc2]) => {
  const locScore = calculateLocationProximity(loc1, loc2);
  console.log(
    `"${loc1 || "Unknown"}" ↔ "${loc2 || "Unknown"}": ${locScore.toFixed(2)} (${(locScore * 100).toFixed(0)}%)`
  );
});

// 5. FINAL MATCH SCORE
console.log("\n🎯 5. FINAL MATCH SCORE CALCULATION");
console.log("-".repeat(60));

const WEIGHTS = {
  VECTOR_SIMILARITY: 0.4,
  SKILL_COMPLEMENTARITY: 0.3,
  EXPERIENCE_BALANCE: 0.2,
  LOCATION_PROXIMITY: 0.1,
};

const vectorSim = 0.85;
const locationProx = 1.0;

const normalizedVectorSim = (vectorSim + 1) / 2;

const totalScore =
  normalizedVectorSim * WEIGHTS.VECTOR_SIMILARITY +
  skillScore * WEIGHTS.SKILL_COMPLEMENTARITY +
  expScore * WEIGHTS.EXPERIENCE_BALANCE +
  locationProx * WEIGHTS.LOCATION_PROXIMITY;

console.log("Score Breakdown:");
console.log(
  `  Vector Similarity:      ${normalizedVectorSim.toFixed(4)} × 40% = ${(normalizedVectorSim * 0.4).toFixed(4)}`
);
console.log(
  `  Skill Complementarity:  ${skillScore.toFixed(4)} × 30% = ${(skillScore * 0.3).toFixed(4)}`
);
console.log(
  `  Experience Balance:     ${expScore.toFixed(4)} × 20% = ${(expScore * 0.2).toFixed(4)}`
);
console.log(
  `  Location Proximity:     ${locationProx.toFixed(4)} × 10% = ${(locationProx * 0.1).toFixed(4)}`
);
console.log(`  ${"─".repeat(50)}`);
console.log(
  `  TOTAL MATCH SCORE:      ${totalScore.toFixed(4)} (${(totalScore * 100).toFixed(1)}%)`
);

let confidence: string;
if (totalScore >= 0.75) {
  confidence = "🟢 HIGH";
} else if (totalScore >= 0.5) {
  confidence = "🟡 MEDIUM";
} else {
  confidence = "🔴 LOW";
}

console.log(`  Confidence Level:       ${confidence}`);

// SUMMARY
console.log("\n" + "=".repeat(60));
console.log("✅ DEMO COMPLETE");
console.log("=".repeat(60));
console.log("\nKey Features Demonstrated:");
console.log("  ✓ Cosine similarity for vector embeddings");
console.log("  ✓ Skill complementarity detection");
console.log("  ✓ Experience level balancing");
console.log("  ✓ Location proximity scoring");
console.log("  ✓ Multi-factor weighted scoring");
console.log("\nThe matching algorithm is ready for production! 🚀\n");
