import "@jest/globals";
import { generateDataHash, generateProfileText } from "../embeddings";
import { prisma } from "../prisma";

// Mock Prisma
jest.mock("../prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

describe("Embeddings Module", () => {
  describe("generateDataHash", () => {
    it("should generate consistent hash for same data", () => {
      const skills = [
        { skillName: "React", proficiency: "EXPERT", yearsOfExp: 5 },
        { skillName: "Node.js", proficiency: "INTERMEDIATE", yearsOfExp: 2 },
      ];
      const interests = ["Web Development", "AI"];

      const hash1 = generateDataHash(skills, interests);
      const hash2 = generateDataHash(skills, interests);

      expect(hash1.skillsHash).toBe(hash2.skillsHash);
      expect(hash1.interestsHash).toBe(hash2.interestsHash);
    });

    it("should generate different hash for different data", () => {
      const skills1 = [{ skillName: "React", proficiency: "EXPERT", yearsOfExp: 5 }];
      const skills2 = [{ skillName: "Python", proficiency: "EXPERT", yearsOfExp: 5 }];
      const interests = ["Web Development"];

      const hash1 = generateDataHash(skills1, interests);
      const hash2 = generateDataHash(skills2, interests);

      expect(hash1.skillsHash).not.toBe(hash2.skillsHash);
    });

    it("should handle empty arrays", () => {
      const hash = generateDataHash([], []);

      expect(hash.skillsHash).toBeDefined();
      expect(hash.interestsHash).toBeDefined();
      expect(typeof hash.skillsHash).toBe("string");
      expect(typeof hash.interestsHash).toBe("string");
    });

    it("should be order-independent for skills", () => {
      const skills1 = [
        { skillName: "React", proficiency: "EXPERT", yearsOfExp: 5 },
        { skillName: "Node.js", proficiency: "INTERMEDIATE", yearsOfExp: 2 },
      ];
      const skills2 = [
        { skillName: "Node.js", proficiency: "INTERMEDIATE", yearsOfExp: 2 },
        { skillName: "React", proficiency: "EXPERT", yearsOfExp: 5 },
      ];
      const interests = ["Web Development"];

      const hash1 = generateDataHash(skills1, interests);
      const hash2 = generateDataHash(skills2, interests);

      expect(hash1.skillsHash).toBe(hash2.skillsHash);
    });
  });

  describe("generateProfileText", () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it("should generate profile text with all fields", async () => {
      const mockUser = {
        id: "user-1",
        name: "John Doe",
        bio: "Software Engineer",
        location: "New York",
        skills: [
          { skillName: "React", proficiency: "EXPERT", yearsOfExp: 5 },
          { skillName: "Node.js", proficiency: "INTERMEDIATE", yearsOfExp: 2 },
        ],
        interests: [{ interest: "Web Development" }, { interest: "AI" }],
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const profileText = await generateProfileText("user-1");

      // The function doesn't include name in the output, only bio, location, skills, and interests
      expect(profileText).toContain("Software Engineer");
      expect(profileText).toContain("New York");
      expect(profileText).toContain("React");
      expect(profileText).toContain("Node.js");
      expect(profileText).toContain("Web Development");
      expect(profileText).toContain("AI");
    });

    it("should handle user with minimal data", async () => {
      const mockUser = {
        id: "user-1",
        name: "Jane Doe",
        bio: null,
        location: null,
        skills: [],
        interests: [],
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const profileText = await generateProfileText("user-1");

      // With no bio, location, skills, or interests, the profile text will be empty
      expect(typeof profileText).toBe("string");
    });

    it("should throw error if user not found", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(generateProfileText("non-existent")).rejects.toThrow("User not found");
    });

    it("should include proficiency levels in profile text", async () => {
      const mockUser = {
        id: "user-1",
        name: "John Doe",
        bio: "Developer",
        location: "SF",
        skills: [{ skillName: "React", proficiency: "EXPERT", yearsOfExp: 5 }],
        interests: [],
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const profileText = await generateProfileText("user-1");

      // Proficiency is lowercase in the output
      expect(profileText.toLowerCase()).toContain("expert");
    });

    it("should include years of experience when available", async () => {
      const mockUser = {
        id: "user-1",
        name: "John Doe",
        bio: "Developer",
        location: "SF",
        skills: [{ skillName: "React", proficiency: "EXPERT", yearsOfExp: 5 }],
        interests: [],
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const profileText = await generateProfileText("user-1");

      expect(profileText).toContain("5");
    });
  });
});
