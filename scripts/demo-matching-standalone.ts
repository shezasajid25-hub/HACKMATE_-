/**
 * Standalone Demonstration of Matching Algorithm
 * Shows core algorithm functions without database dependency
 */

import {
  cosineSimilarity,
  calculateSkillComplementarity,
  calculateExperienceBalance,
  calculateLocationProximity,
  generateMatchExplanation,
  type UserMatchProfile,
} from "../lib/matching";

console.log("🎯 HackMate Matching Algorithm Demo\n");
console.log("=".repeat(60));

// ============================================
// 1. COSINE SIMILARITY DEMO
// ============================================
console.log("\n📊 1. COSINE SIMILARITY CALCULATION");
console.log("-".repeat(60));

const embedding1 = [0.8, 0.6, 0.4, 0.2, 0.1];
const embedding2 = [0.7, 0.5, 0.5, 0.3, 0.2];
const similarity = cosineSimilarity(embedding1, embedding2);

console.log("User A Embedding:", embedding1);
console.log("User B Embedding:", embedding2);
console.log(`Cosine Similarity: ${similarity.toFixed(4)} (${(similarity * 100).toFixed(1)}%)`);

// ============================================
// 2. SKILL COMPLEMENTARITY DEMO
// ============================================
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
console.log("Analysis: Good complementarity - shared React knowledge with unique expertise");

// ============================================
// 3. EXPERIENCE BALANCE DEMO
// ============================================
console.log("\n⚖️  3. EXPERIENCE LEVEL BALANCE");
console.log("-".repeat(60));

const expScore = calculateExperienceBalance(aliceSkills, bobSkills);

const aliceAvgExp =
  aliceSkills.reduce((sum, s) => sum + (s.yearsOfExp || 0), 0) / aliceSkills.length;
const bobAvgExp = bobSkills.reduce((sum, s) => sum + (s.yearsOfExp || 0), 0) / bobSkills.length;

console.log(`Alice Average Experience: ${aliceAvgExp.toFixed(1)} years`);
console.log(`Bob Average Experience: ${bobAvgExp.toFixed(1)} years`);
console.log(`Balance Score: ${expScore.toFixed(4)} (${(expScore * 100).toFixed(1)}%)`);
console.log("Analysis: Similar experience levels - great for peer collaboration");

// ============================================
// 4. LOCATION PROXIMITY DEMO
// ============================================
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

// ============================================
// 5. MATCH EXPLANATION DEMO
// ============================================
console.log("\n💡 5. MATCH EXPLANATION GENERATION");
console.log("-".repeat(60));

const userA: UserMatchProfile = {
  userId: "alice123",
  name: "Alice",
  skills: aliceSkills,
  interests: ["Web Development", "AI", "Open Source"],
  location: "San Francisco, CA",
  embedding: [],
  lookingForTeam: true,
  availableForHire: false,
};

const userB: UserMatchProfile = {
  userId: "bob456",
  name: "Bob",
  skills: bobSkills,
  interests: ["Web Development", "Cloud Computing", "DevOps"],
  location: "San Francisco, CA",
  embedding: [],
  lookingForTeam: true,
  availableForHire: false,
};

const scores = {
  vectorSimilarity: 0.85,
  skillComplementarity: skillScore,
  experienceBalance: expScore,
  locationProximity: 1.0,
};

const explanations = generateMatchExplanation(userA, userB, scores);

console.log("\nMatch Explanations:");
explanations.forEach((explanation, index) => {
  console.log(`  ${index + 1}. ${explanation}`);
});

// ============================================
// 6. FINAL MATCH SCORE CALCULATION
// ============================================
console.log("\n🎯 6. FINAL MATCH SCORE");
console.log("-".repeat(60));

const WEIGHTS = {
  VECTOR_SIMILARITY: 0.4,
  SKILL_COMPLEMENTARITY: 0.3,
  EXPERIENCE_BALANCE: 0.2,
  LOCATION_PROXIMITY: 0.1,
};

const normalizedVectorSim = (scores.vectorSimilarity + 1) / 2; // Normalize from [-1,1] to [0,1]

const totalScore =
  normalizedVectorSim * WEIGHTS.VECTOR_SIMILARITY +
  scores.skillComplementarity * WEIGHTS.SKILL_COMPLEMENTARITY +
  scores.experienceBalance * WEIGHTS.EXPERIENCE_BALANCE +
  scores.locationProximity * WEIGHTS.LOCATION_PROXIMITY;

console.log("Score Breakdown:");
console.log(
  `  Vector Similarity:      ${normalizedVectorSim.toFixed(4)} × 40% = ${(normalizedVectorSim * 0.4).toFixed(4)}`
);
console.log(
  `  Skill Complementarity:  ${scores.skillComplementarity.toFixed(4)} × 30% = ${(scores.skillComplementarity * 0.3).toFixed(4)}`
);
console.log(
  `  Experience Balance:     ${scores.experienceBalance.toFixed(4)} × 20% = ${(scores.experienceBalance * 0.2).toFixed(4)}`
);
console.log(
  `  Location Proximity:     ${scores.locationProximity.toFixed(4)} × 10% = ${(scores.locationProximity * 0.1).toFixed(4)}`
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

// ============================================
// SUMMARY
// ============================================
console.log("\n" + "=".repeat(60));
console.log("✅ DEMO COMPLETE");
console.log("=".repeat(60));
console.log("\nKey Takeaways:");
console.log("  • Multi-factor scoring provides comprehensive match quality");
console.log("  • Weighted approach balances different compatibility aspects");
console.log("  • Human-readable explanations make matches transparent");
console.log("  • Algorithm is optimized for performance and scalability");
console.log("\nThe matching algorithm is ready for production use! 🚀\n");
