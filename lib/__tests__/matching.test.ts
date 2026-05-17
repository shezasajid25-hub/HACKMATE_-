import {
  cosineSimilarity,
  euclideanDistance,
  calculateSkillComplementarity,
  calculateExperienceBalance,
  calculateLocationProximity,
  generateMatchExplanation,
} from "../matching";
import { describe, it, expect } from "@jest/globals";

describe("Matching Algorithm", () => {
  describe("cosineSimilarity", () => {
    it("should return 1 for identical vectors", () => {
      const vectorA = [1, 2, 3, 4];
      const vectorB = [1, 2, 3, 4];
      expect(cosineSimilarity(vectorA, vectorB))?.toBe(1);
    });

    it("should return 0 for orthogonal vectors", () => {
      const vectorA = [1, 0, 0];
      const vectorB = [0, 1, 0];
      expect(cosineSimilarity(vectorA, vectorB))?.toBe(0);
    });

    it("should return -1 for opposite vectors", () => {
      const vectorA = [1, 2, 3];
      const vectorB = [-1, -2, -3];
      expect(cosineSimilarity(vectorA, vectorB))?.toBeCloseTo(-1, 5);
    });

    it("should throw error for vectors of different lengths", () => {
      const vectorA = [1, 2, 3];
      const vectorB = [1, 2];
      expect(() => cosineSimilarity(vectorA, vectorB))?.toThrow(
        "Vectors must have the same dimension"
      );
    });

    it("should handle zero vectors", () => {
      const vectorA = [0, 0, 0];
      const vectorB = [1, 2, 3];
      expect(cosineSimilarity(vectorA, vectorB))?.toBe(0);
    });
  });

  describe("euclideanDistance", () => {
    it("should return 0 for identical vectors", () => {
      const vectorA = [1, 2, 3];
      const vectorB = [1, 2, 3];
      expect(euclideanDistance(vectorA, vectorB))?.toBe(0);
    });

    it("should calculate correct distance", () => {
      const vectorA = [0, 0];
      const vectorB = [3, 4];
      expect(euclideanDistance(vectorA, vectorB))?.toBe(5);
    });

    it("should throw error for vectors of different lengths", () => {
      const vectorA = [1, 2, 3];
      const vectorB = [1, 2];
      expect(() => euclideanDistance(vectorA, vectorB))?.toThrow(
        "Vectors must have the same dimension"
      );
    });

    it("should handle negative values", () => {
      const vectorA = [-1, -2];
      const vectorB = [1, 2];
      expect(euclideanDistance(vectorA, vectorB))?.toBeCloseTo(4.47, 2);
    });
  });

  describe("calculateSkillComplementarity", () => {
    it("should return high score for complementary skills", () => {
      const userASkills = [
        { skillName: "React", proficiency: "EXPERT", yearsOfExp: 5 },
        { skillName: "Node.js", proficiency: "INTERMEDIATE", yearsOfExp: 2 },
      ];
      const userBSkills = [
        { skillName: "Python", proficiency: "EXPERT", yearsOfExp: 4 },
        { skillName: "Docker", proficiency: "ADVANCED", yearsOfExp: 3 },
      ];
      const score = calculateSkillComplementarity(userASkills, userBSkills);
      expect(score)?.toBeGreaterThan(0);
      expect(score)?.toBeLessThanOrEqual(1);
    });

    it("should return lower score for overlapping skills", () => {
      const userASkills = [
        { skillName: "React", proficiency: "EXPERT", yearsOfExp: 5 },
        { skillName: "Node.js", proficiency: "INTERMEDIATE", yearsOfExp: 2 },
      ];
      const userBSkills = [
        { skillName: "React", proficiency: "ADVANCED", yearsOfExp: 3 },
        { skillName: "Node.js", proficiency: "EXPERT", yearsOfExp: 4 },
      ];
      const score = calculateSkillComplementarity(userASkills, userBSkills);
      expect(score)?.toBeGreaterThanOrEqual(0);
      expect(score)?.toBeLessThanOrEqual(1);
    });

    it("should handle empty skill arrays", () => {
      const score = calculateSkillComplementarity([], []);
      expect(score)?.toBe(0);
    });

    it("should handle one empty skill array", () => {
      const userASkills = [{ skillName: "React", proficiency: "EXPERT", yearsOfExp: 5 }];
      const score = calculateSkillComplementarity(userASkills, []);
      expect(score)?.toBeGreaterThanOrEqual(0);
    });
  });

  describe("calculateExperienceBalance", () => {
    it("should return high score for balanced experience", () => {
      const userASkills = [{ skillName: "React", proficiency: "INTERMEDIATE", yearsOfExp: 3 }];
      const userBSkills = [{ skillName: "Python", proficiency: "INTERMEDIATE", yearsOfExp: 3 }];
      const score = calculateExperienceBalance(userASkills, userBSkills);
      expect(score)?.toBeGreaterThan(0.5);
      expect(score)?.toBeLessThanOrEqual(1);
    });

    it("should return lower score for imbalanced experience", () => {
      const userASkills = [{ skillName: "React", proficiency: "BEGINNER", yearsOfExp: 1 }];
      const userBSkills = [{ skillName: "Python", proficiency: "EXPERT", yearsOfExp: 10 }];
      const score = calculateExperienceBalance(userASkills, userBSkills);
      expect(score)?.toBeGreaterThanOrEqual(0);
      expect(score)?.toBeLessThanOrEqual(0.5);
    });

    it("should handle null years of experience", () => {
      const userASkills = [{ skillName: "React", proficiency: "INTERMEDIATE", yearsOfExp: null }];
      const userBSkills = [{ skillName: "Python", proficiency: "INTERMEDIATE", yearsOfExp: null }];
      const score = calculateExperienceBalance(userASkills, userBSkills);
      expect(score)?.toBeGreaterThanOrEqual(0);
      expect(score)?.toBeLessThanOrEqual(1);
    });

    it("should handle empty skill arrays", () => {
      const score = calculateExperienceBalance([], []);
      expect(score)?.toBe(0.5); // Returns neutral score for empty arrays
    });
  });

  describe("calculateLocationProximity", () => {
    it("should return 1 for same location", () => {
      const score = calculateLocationProximity("New York", "New York");
      expect(score)?.toBe(1);
    });

    it("should return 0.3 for different locations", () => {
      const score = calculateLocationProximity("New York", "Los Angeles");
      expect(score)?.toBe(0.3);
    });

    it("should return 0.5 when one location is null", () => {
      const score = calculateLocationProximity("New York", null);
      expect(score)?.toBe(0.5);
    });

    it("should return 0.5 when both locations are null", () => {
      const score = calculateLocationProximity(null, null);
      expect(score)?.toBe(0.5);
    });

    it("should be case insensitive", () => {
      const score = calculateLocationProximity("new york", "NEW YORK");
      expect(score)?.toBe(1);
    });

    it("should handle whitespace", () => {
      const score = calculateLocationProximity("  New York  ", "New York");
      expect(score)?.toBe(1);
    });
  });

  describe("generateMatchExplanation", () => {
    const mockUserA = {
      userId: "user-a",
      name: "Alice",
      skills: [
        { skillName: "React", proficiency: "EXPERT", yearsOfExp: 5 },
        { skillName: "Node.js", proficiency: "INTERMEDIATE", yearsOfExp: 2 },
      ],
      interests: ["Web Development", "AI"],
      location: "New York",
      embedding: [0.1, 0.2, 0.3],
      lookingForTeam: true,
      availableForHire: true,
    };

    const mockUserB = {
      userId: "user-b",
      name: "Bob",
      skills: [
        { skillName: "Python", proficiency: "EXPERT", yearsOfExp: 4 },
        { skillName: "Docker", proficiency: "ADVANCED", yearsOfExp: 3 },
      ],
      interests: ["Machine Learning", "DevOps"],
      location: "San Francisco",
      embedding: [0.4, 0.5, 0.6],
      lookingForTeam: true,
      availableForHire: false,
    };

    const mockScores = {
      vectorSimilarity: 0.85,
      skillComplementarity: 0.75,
      experienceBalance: 0.8,
      locationProximity: 0.5,
    };

    it("should generate explanation array", () => {
      const explanation = generateMatchExplanation(mockUserA, mockUserB, mockScores);

      expect(Array.isArray(explanation))?.toBe(true);
      expect(explanation?.length)?.toBeGreaterThan(0);
    });

    it("should include skill highlights for high vector similarity", () => {
      const highScores = { ...mockScores, vectorSimilarity: 0.85 };
      const explanation = generateMatchExplanation(mockUserA, mockUserB, highScores);

      expect(explanation?.some((exp) => exp?.includes("compatible")))?.toBe(true);
    });

    it("should mention complementary skills", () => {
      const explanation = generateMatchExplanation(mockUserA, mockUserB, mockScores);

      expect(
        explanation?.some((exp) => exp?.includes("Complementary") || exp?.includes("brings"))
      )?.toBe(true);
    });

    it("should handle users with no skills", () => {
      const userNoSkills = { ...mockUserA, skills: [] };
      const explanation = generateMatchExplanation(userNoSkills, mockUserB, mockScores);

      expect(Array.isArray(explanation))?.toBe(true);
    });

    it("should handle users with no interests", () => {
      const userNoInterests = { ...mockUserA, interests: [] };
      const explanation = generateMatchExplanation(userNoInterests, mockUserB, mockScores);

      expect(Array.isArray(explanation))?.toBe(true);
    });

    it("should mention location when same", () => {
      const userSameLocation = { ...mockUserB, location: "New York" };
      const explanation = generateMatchExplanation(mockUserA, userSameLocation, mockScores);

      expect(explanation?.some((exp) => exp?.includes("location") || exp?.includes("📍")))?.toBe(
        true
      );
    });
  });
});
