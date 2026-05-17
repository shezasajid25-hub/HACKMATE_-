import { z } from "zod";
import { SkillLevel } from "@prisma/client";

/**
 * User Validation Schemas
 * Used for validating user-related API requests
 */

export const updateUserProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
  location: z.string().optional(),
  githubUrl: z.string().url("Invalid GitHub URL").optional().or(z.literal("")),
  linkedinUrl: z.string().url("Invalid LinkedIn URL").optional().or(z.literal("")),
  portfolioUrl: z.string().url("Invalid portfolio URL").optional().or(z.literal("")),
  avatar: z.string().url("Invalid avatar URL").optional().or(z.literal("")),
  lookingForTeam: z.boolean().optional(),
  availableForHire: z.boolean().optional(),
});

export const userSkillSchema = z.object({
  skillName: z.string().min(1, "Skill name is required"),
  proficiency: z.nativeEnum(SkillLevel),
  yearsOfExp: z.number().int().min(0).max(50).optional(),
});

export const addUserSkillsSchema = z.object({
  skills: z.array(userSkillSchema).min(1, "At least one skill is required"),
});

export const updateUserSkillSchema = z.object({
  proficiency: z.nativeEnum(SkillLevel).optional(),
  yearsOfExp: z.number().int().min(0).max(50).optional(),
});

export const userInterestSchema = z.object({
  interest: z.string().min(1, "Interest is required"),
});

export const addUserInterestsSchema = z.object({
  interests: z.array(z.string().min(1)).min(1, "At least one interest is required"),
});

export const getUsersQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  search: z.string().optional(),
  skills: z.string().optional(), // comma-separated
  lookingForTeam: z
    .string()
    .transform((val) => val === "true")
    .optional(),
});

// Type exports
export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>;
export type UserSkillInput = z.infer<typeof userSkillSchema>;
export type AddUserSkillsInput = z.infer<typeof addUserSkillsSchema>;
export type UpdateUserSkillInput = z.infer<typeof updateUserSkillSchema>;
export type UserInterestInput = z.infer<typeof userInterestSchema>;
export type AddUserInterestsInput = z.infer<typeof addUserInterestsSchema>;
export type GetUsersQuery = z.infer<typeof getUsersQuerySchema>;
