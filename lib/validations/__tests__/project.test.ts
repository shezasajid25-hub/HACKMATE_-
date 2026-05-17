/**
 * Tests for project validation schemas
 */

import { createProjectSchema, updateProjectSchema, projectCommentSchema } from "../project";
import { describe, it, expect } from "@jest/globals";

describe("Project Validation Schemas", () => {
  describe("createProjectSchema", () => {
    it("should validate valid project data", () => {
      const validData = {
        title: "My Project",
        description: "A great project",
        techStack: ["React", "Node.js"],
        githubUrl: "https://github.com/user/repo",
      };

      const result = createProjectSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should require title", () => {
      const invalidData = {
        description: "A great project",
        techStack: ["React"],
      };

      const result = createProjectSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should require description", () => {
      const invalidData = {
        title: "My Project",
        techStack: ["React"],
      };

      const result = createProjectSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should validate GitHub URL format", () => {
      const invalidData = {
        title: "My Project",
        description: "Description",
        techStack: ["React"],
        githubUrl: "not-a-url",
      };

      const result = createProjectSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should accept optional fields", () => {
      const validData = {
        title: "My Project",
        description: "Description",
        techStack: ["React"],
        demoUrl: "https://demo.com",
        imageUrl: "https://image.com/pic.jpg",
      };

      const result = createProjectSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });
  });

  describe("updateProjectSchema", () => {
    it("should allow partial updates", () => {
      const validData = {
        id: "123e4567-e89b-12d3-a456-426614174000",
        title: "Updated Title",
      };

      const result = updateProjectSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should require id field", () => {
      const invalidData = {
        title: "Updated Title",
      };

      const result = updateProjectSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should validate updated fields", () => {
      const invalidData = {
        id: "123e4567-e89b-12d3-a456-426614174000",
        githubUrl: "not-a-url",
      };

      const result = updateProjectSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });
  });

  describe("projectCommentSchema", () => {
    it("should validate valid comment", () => {
      const validData = {
        content: "Great project!",
      };

      const result = projectCommentSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should require content", () => {
      const invalidData = {};

      const result = projectCommentSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should reject empty content", () => {
      const invalidData = {
        content: "",
      };

      const result = projectCommentSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });
  });
});
