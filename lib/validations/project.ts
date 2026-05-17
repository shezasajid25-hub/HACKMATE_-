import { z } from "zod";

/**
 * Project Validation Schemas
 * Defines validation rules for project-related operations
 */

// Base project schema
export const projectSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be less than 100 characters"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(5000, "Description must be less than 5000 characters"),
  shortDesc: z.string().max(200, "Short description must be less than 200 characters").optional(),

  // Project details
  teamId: z.string().uuid().optional(),
  eventId: z.string().uuid().optional(),

  // Project links
  githubUrl: z.string().url("Invalid GitHub URL").optional().or(z.literal("")),
  liveUrl: z.string().url("Invalid live URL").optional().or(z.literal("")),
  videoUrl: z.string().url("Invalid video URL").optional().or(z.literal("")),

  // Project metadata
  techStack: z
    .array(z.string())
    .min(1, "At least one technology is required")
    .max(20, "Maximum 20 technologies allowed"),
  tags: z.array(z.string()).max(10, "Maximum 10 tags allowed").optional().default([]),
  coverImage: z.string().url("Invalid cover image URL").optional(),
  images: z
    .array(z.string().url("Invalid image URL"))
    .max(10, "Maximum 10 images allowed")
    .optional()
    .default([]),

  // Status
  isPublished: z.boolean().optional().default(false),
});

// Create project schema
export const createProjectSchema = projectSchema;

// Update project schema (all fields optional except those that shouldn't change)
export const updateProjectSchema = projectSchema.partial().extend({
  id: z.string().uuid(),
});

// Project query/filter schema
export const projectQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(12),
  search: z.string().optional(),
  techStack: z.string().optional(), // Comma-separated tech stack filter
  tags: z.string().optional(), // Comma-separated tags filter
  teamId: z.string().uuid().optional(),
  userId: z.string().uuid().optional(),
  eventId: z.string().uuid().optional(),
  isPublished: z.coerce.boolean().optional(),
  isFeatured: z.coerce.boolean().optional(),
  sortBy: z
    .enum(["createdAt", "updatedAt", "likeCount", "viewCount", "commentCount"])
    .optional()
    .default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
});

// Project comment schema
export const projectCommentSchema = z.object({
  content: z
    .string()
    .min(1, "Comment cannot be empty")
    .max(1000, "Comment must be less than 1000 characters"),
});

// Update comment schema
export const updateProjectCommentSchema = z.object({
  content: z
    .string()
    .min(1, "Comment cannot be empty")
    .max(1000, "Comment must be less than 1000 characters"),
});

// File upload schema
export const fileUploadSchema = z.object({
  file: z.instanceof(File),
  maxSize: z
    .number()
    .optional()
    .default(10 * 1024 * 1024), // 10MB default
  allowedTypes: z
    .array(z.string())
    .optional()
    .default(["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm"]),
});

// GitHub repository validation
export const githubRepoSchema = z.object({
  url: z
    .string()
    .url()
    .regex(/^https:\/\/github\.com\/[\w-]+\/[\w-]+\/?$/, "Invalid GitHub repository URL"),
});

// Type exports
export type ProjectInput = z.infer<typeof projectSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type ProjectQuery = z.infer<typeof projectQuerySchema>;
export type ProjectCommentInput = z.infer<typeof projectCommentSchema>;
export type UpdateProjectCommentInput = z.infer<typeof updateProjectCommentSchema>;
export type FileUploadInput = z.infer<typeof fileUploadSchema>;
export type GitHubRepoInput = z.infer<typeof githubRepoSchema>;
