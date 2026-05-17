/**
 * Tests for team validation schemas
 */

import {
  createTeamSchema,
  updateTeamSchema,
  inviteToTeamSchema,
  addTeamMemberSchema,
} from "../team";
import { describe, it, expect } from "@jest/globals";

describe("Team Validation Schemas", () => {
  describe("createTeamSchema", () => {
    it("should validate valid team data", () => {
      const validData = {
        name: "Awesome Team",
        description: "A great team",
        maxMembers: 5,
      };

      const result = createTeamSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should require name", () => {
      const invalidData = {
        description: "A great team",
      };

      const result = createTeamSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should validate name length", () => {
      const invalidData = {
        name: "AB", // Too short
      };

      const result = createTeamSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should validate maxMembers range", () => {
      const invalidData = {
        name: "Team",
        description: "Description",
        maxMembers: 25, // Too high
      };

      const result = createTeamSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should accept optional fields", () => {
      const validData = {
        name: "Team",
        description: "Description",
        requiredSkills: ["React", "Node.js"],
      };

      const result = createTeamSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should use default values", () => {
      const validData = {
        name: "Team",
      };

      const result = createTeamSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
      if (result?.success) {
        expect(result?.data?.isLookingForMembers)?.toBe(true);
        expect(result?.data?.maxMembers)?.toBe(4);
      }
    });
  });

  describe("updateTeamSchema", () => {
    it("should allow partial updates", () => {
      const validData = {
        name: "Updated Name",
      };

      const result = updateTeamSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should validate updated fields", () => {
      const invalidData = {
        maxMembers: 25, // Too high
      };

      const result = updateTeamSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should validate name length when provided", () => {
      const invalidData = {
        name: "AB", // Too short
      };

      const result = updateTeamSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });
  });

  describe("inviteToTeamSchema", () => {
    it("should validate valid invitation", () => {
      const validData = {
        email: "user@example.com",
      };

      const result = inviteToTeamSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should require email", () => {
      const invalidData = {};

      const result = inviteToTeamSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should validate email format", () => {
      const invalidData = {
        email: "not-an-email",
      };

      const result = inviteToTeamSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });
  });

  describe("addTeamMemberSchema", () => {
    it("should validate valid member data", () => {
      const validData = {
        userId: "123e4567-e89b-12d3-a456-426614174000",
        role: "MEMBER",
      };

      const result = addTeamMemberSchema?.safeParse(validData);
      expect(result?.success)?.toBe(true);
    });

    it("should require userId", () => {
      const invalidData = {
        role: "MEMBER",
      };

      const result = addTeamMemberSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });

    it("should validate UUID format", () => {
      const invalidData = {
        userId: "not-a-uuid",
        role: "MEMBER",
      };

      const result = addTeamMemberSchema?.safeParse(invalidData);
      expect(result?.success)?.toBe(false);
    });
  });
});
