import { z } from "zod";
import { OrganizationType } from "@prisma/client";

/**
 * Organization Validation Schemas
 * Used for validating organization-related API requests
 */

export const createOrganizationSchema = z.object({
  name: z.string().min(2, "Organization name must be at least 2 characters"),
  type: z.nativeEnum(OrganizationType),
  email: z.string().email("Invalid email address"),
  website: z.string().url("Invalid website URL").optional().or(z.literal("")),
  description: z.string().max(1000, "Description must be less than 1000 characters").optional(),
  logo: z.string().min(1, "Logo is required"), // Now required and will contain the uploaded file URL
  authUserId: z.string().optional(), // Supabase auth user ID
  contactName: z.string().optional(),
  contactEmail: z.string().email("Invalid contact email").optional().or(z.literal("")),
  contactPhone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
});

export const updateOrganizationSchema = z.object({
  name: z.string().min(2, "Organization name must be at least 2 characters").optional(),
  type: z.nativeEnum(OrganizationType).optional(),
  website: z.string().url("Invalid website URL").optional().or(z.literal("")),
  description: z.string().max(1000, "Description must be less than 1000 characters").optional(),
  logo: z.string().url("Invalid logo URL").optional().or(z.literal("")),
  contactName: z.string().optional(),
  contactEmail: z.string().email("Invalid contact email").optional().or(z.literal("")),
  contactPhone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
});

export const getOrganizationsQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  search: z.string().optional(),
  type: z.nativeEnum(OrganizationType).optional(),
  isVerified: z
    .string()
    .transform((val) => val === "true")
    .optional(),
});

// Type exports
export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type GetOrganizationsQuery = z.infer<typeof getOrganizationsQuerySchema>;
