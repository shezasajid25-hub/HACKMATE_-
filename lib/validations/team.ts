import { z } from "zod";
import { TeamRole, InvitationStatus } from "@prisma/client";

/**
 * Team Validation Schemas
 * Used for validating team-related API requests
 */

export const createTeamSchema = z.object({
  name: z.string().min(3, "Team name must be at least 3 characters"),
  description: z.string().max(1000, "Description must be less than 1000 characters").optional(),
  eventId: z.string().uuid("Invalid event ID").optional(),
  isLookingForMembers: z.boolean().default(true),
  maxMembers: z.number().int().min(1).max(20).default(4),
  requiredSkills: z.array(z.string()).default([]),
});

// Cannot use .partial() on schemas with potential refinements, so we create it manually
export const updateTeamSchema = z.object({
  name: z.string().min(3, "Team name must be at least 3 characters").optional(),
  description: z.string().max(1000, "Description must be less than 1000 characters").optional(),
  eventId: z.string().uuid("Invalid event ID").optional(),
  isLookingForMembers: z.boolean().optional(),
  maxMembers: z.number().int().min(1).max(20).optional(),
  requiredSkills: z.array(z.string()).optional(),
});

export const getTeamsQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  search: z.string().optional(),
  eventId: z.string().uuid().optional(),
  isLookingForMembers: z
    .string()
    .transform((val) => val === "true")
    .optional(),
  requiredSkills: z.string().optional(), // comma-separated
});

export const addTeamMemberSchema = z.object({
  userId: z.string().uuid("Invalid user ID"),
  role: z.nativeEnum(TeamRole).default(TeamRole.MEMBER),
});

export const updateTeamMemberSchema = z.object({
  role: z.nativeEnum(TeamRole),
});

export const inviteToTeamSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const respondToInvitationSchema = z.object({
  status: z.enum([InvitationStatus.ACCEPTED, InvitationStatus.DECLINED]),
});

// Type exports
export type CreateTeamInput = z.infer<typeof createTeamSchema>;
export type UpdateTeamInput = z.infer<typeof updateTeamSchema>;
export type GetTeamsQuery = z.infer<typeof getTeamsQuerySchema>;
export type AddTeamMemberInput = z.infer<typeof addTeamMemberSchema>;
export type UpdateTeamMemberInput = z.infer<typeof updateTeamMemberSchema>;
export type InviteToTeamInput = z.infer<typeof inviteToTeamSchema>;
export type RespondToInvitationInput = z.infer<typeof respondToInvitationSchema>;
