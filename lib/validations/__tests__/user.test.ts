import {
  updateUserProfileSchema,
  userSkillSchema,
  addUserSkillsSchema,
  updateUserSkillSchema,
  userInterestSchema,
  addUserInterestsSchema,
  getUsersQuerySchema,
} from "../user";
import { SkillLevel } from "@prisma/client";
import { describe, it, expect } from "@jest/globals";

describe("User Validation Schemas", () => {
  describe("updateUserProfileSchema", () => {
    it("should validate valid profile update", () => {
      const validData = {
        name: "John Doe",
        bio: "Software Engineer",
        location: "New York",
        lookingForTeam: true,
        availableForHire: false,
      };

      const result = updateUserProfileSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should reject name that is too short", () => {
      const invalidData = {
        name: "J",
      };

      const result = updateUserProfileSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should accept partial updates", () => {
      const partialData = {
        name: "John Doe",
      };

      const result = updateUserProfileSchema?.safeParse(partialData);
      expect(result?.success)?.toBe(true);
    });

    it("should accept empty object", () => {
      const result = updateUserProfileSchema?.safeParse({});
      expect(result?.success)?.toBe(true);
    });
  });

  describe("userSkillSchema", () => {
    it("should validate valid skill", () => {
      const validSkill = {
        skillName: "React",
        proficiency: SkillLevel?.EXPERT,
        yearsOfExp: 5,
      };

      const result = userSkillSchema?.safeParse(validSkill);
      expect(result?.success)?.toBe(true);
    });

    it("should reject empty skill name", () => {
      const invalidSkill = {
        skillName: "",
        proficiency: SkillLevel?.EXPERT,
      };

      const result = userSkillSchema?.safeParse(invalidSkill);
      expect(result?.success)?.toBe(false);
    });

    it("should reject invalid proficiency level", () => {
      const invalidSkill = {
        skillName: "React",
        proficiency: "INVALID_LEVEL",
      };

      const result = userSkillSchema?.safeParse(invalidSkill);
      expect(result?.success)?.toBe(false);
    });

    it("should accept skill without years of experience", () => {
      const validSkill = {
        skillName: "React",
        proficiency: SkillLevel?.BEGINNER,
      };

      const result = userSkillSchema?.safeParse(validSkill);
      expect(result?.success)?.toBe(true);
    });
  });

  describe("addUserSkillsSchema", () => {
    it("should validate array of skills", () => {
      const validData = {
        skills: [
          { skillName: "React", proficiency: SkillLevel?.EXPERT, yearsOfExp: 5 },
          { skillName: "Node.js", proficiency: SkillLevel?.INTERMEDIATE, yearsOfExp: 2 },
        ],
      };

      const result = addUserSkillsSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should reject empty skills array", () => {
      const invalidData = {
        skills: [],
      };

      const result = addUserSkillsSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should reject if any skill is invalid", () => {
      const invalidData = {
        skills: [
          { skillName: "React", proficiency: SkillLevel?.EXPERT },
          { skillName: "", proficiency: SkillLevel?.BEGINNER },
        ],
      };

      const result = addUserSkillsSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });
  });

  describe("updateUserSkillSchema", () => {
    it("should validate proficiency update", () => {
      const validData = {
        proficiency: SkillLevel?.ADVANCED,
      };

      const result = updateUserSkillSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should validate years of experience update", () => {
      const validData = {
        yearsOfExp: 3,
      };

      const result = updateUserSkillSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should validate both fields", () => {
      const validData = {
        proficiency: SkillLevel?.EXPERT,
        yearsOfExp: 10,
      };

      const result = updateUserSkillSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should accept empty object", () => {
      const result = updateUserSkillSchema?.safeParse({});
      expect(result?.success)?.toBe(true);
    });
  });

  describe("userInterestSchema", () => {
    it("should validate valid interest", () => {
      const validData = {
        interest: "Web Development",
      };

      const result = userInterestSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should reject empty interest", () => {
      const invalidData = {
        interest: "",
      };

      const result = userInterestSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });
  });

  describe("addUserInterestsSchema", () => {
    it("should validate array of interests", () => {
      const validData = {
        interests: ["Web Development", "AI", "Machine Learning"],
      };

      const result = addUserInterestsSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should reject empty interests array", () => {
      const invalidData = {
        interests: [],
      };

      const result = addUserInterestsSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should reject array with empty strings", () => {
      const invalidData = {
        interests: ["Web Development", ""],
      };

      const result = addUserInterestsSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });
  });

  describe("getUsersQuerySchema", () => {
    it("should validate valid query parameters", () => {
      const validQuery = {
        page: "1",
        limit: "20",
        search: "john",
        skills: "React,Node.js",
      };

      const result = getUsersQuerySchema?.safeParse(validQuery);
      expect(result?.success)?.toBe(true);
      if (result?.success) {
        expect(result?.data?.page)?.toBe(1);
        expect(result?.data?.limit)?.toBe(20);
      }
    });

    it("should use default values when not provided", () => {
      const result = getUsersQuerySchema?.safeParse({});
      expect(result?.success)?.toBe(true);
    });

    it("should reject invalid page number", () => {
      const invalidQuery = {
        page: "invalid",
      };

      const result = getUsersQuerySchema?.safeParse(invalidQuery);
      expect(result?.success)?.toBe(false);
    });

    it("should reject negative page number", () => {
      const invalidQuery = {
        page: "-1",
      };

      const result = getUsersQuerySchema?.safeParse(invalidQuery);
      expect(result?.success)?.toBe(false);
    });

    it("should accept search parameter", () => {
      const validQuery = {
        search: "developer",
      };

      const result = getUsersQuerySchema?.safeParse(validQuery);
      expect(result?.success)?.toBe(true);
    });
  });
});
