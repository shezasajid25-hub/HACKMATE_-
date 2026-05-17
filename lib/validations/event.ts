import { z } from "zod";
import { EventStatus, RegistrationStatus } from "@prisma/client";

/**
 * Event Validation Schemas
 * Used for validating event-related API requests
 */

export const createEventSchema = z
  .object({
    title: z.string().min(3, "Title must be at least 3 characters"),
    description: z.string().min(10, "Description must be at least 10 characters"),
    shortDesc: z.string().max(200, "Short description must be less than 200 characters").optional(),
    organizerName: z.string().min(2, "Organizer name is required"),
    organizerEmail: z.string().email("Invalid email").optional(),
    website: z.string().url("Invalid website URL").optional().or(z.literal("")),
    isVirtual: z.boolean().default(false),
    venue: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    country: z.string().optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    startDate: z.string().datetime().or(z.date()),
    endDate: z.string().datetime().or(z.date()),
    registrationDeadline: z.string().datetime().or(z.date()).optional(),
    maxTeamSize: z.number().int().min(1).max(20).default(4),
    minTeamSize: z.number().int().min(1).default(1),
    maxParticipants: z.number().int().min(1).optional(),
    prizePool: z.string().optional(),
    tags: z.array(z.string()).default([]),
    status: z.nativeEnum(EventStatus).default(EventStatus.UPCOMING),
  })
  .refine(
    (data) => {
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      return end > start;
    },
    {
      message: "End date must be after start date",
      path: ["endDate"],
    }
  )
  .refine(
    (data) => {
      return data.minTeamSize <= data.maxTeamSize;
    },
    {
      message: "Min team size must be less than or equal to max team size",
      path: ["minTeamSize"],
    }
  );

// Cannot use .partial() on schemas with .refine(), so we create it manually
export const updateEventSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").optional(),
  description: z.string().min(10, "Description must be at least 10 characters").optional(),
  shortDesc: z.string().max(200, "Short description must be less than 200 characters").optional(),
  organizerName: z.string().min(2, "Organizer name is required").optional(),
  organizerEmail: z.string().email("Invalid email").optional(),
  website: z.string().url("Invalid website URL").optional().or(z.literal("")),
  isVirtual: z.boolean().optional(),
  venue: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  startDate: z.string().datetime().or(z.date()).optional(),
  endDate: z.string().datetime().or(z.date()).optional(),
  registrationDeadline: z.string().datetime().or(z.date()).optional(),
  maxTeamSize: z.number().int().min(1).max(20).optional(),
  minTeamSize: z.number().int().min(1).optional(),
  maxParticipants: z.number().int().min(1).optional(),
  prizePool: z.string().optional(),
  tags: z.array(z.string()).optional(),
  status: z.nativeEnum(EventStatus).optional(),
});

export const getEventsQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  search: z.string().optional(),
  status: z.nativeEnum(EventStatus).optional(),
  city: z.string().optional(),
  isVirtual: z
    .string()
    .transform((val) => val === "true")
    .optional(),
  tags: z.string().optional(), // comma-separated
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  latitude: z
    .string()
    .regex(/^-?\d+\.?\d*$/)
    .transform(Number)
    .optional(),
  longitude: z
    .string()
    .regex(/^-?\d+\.?\d*$/)
    .transform(Number)
    .optional(),
  radius: z.string().regex(/^\d+$/).transform(Number).optional(), // in kilometers
});

export const registerForEventSchema = z.object({
  eventId: z.string().uuid("Invalid event ID"),
});

export const updateRegistrationSchema = z.object({
  status: z.nativeEnum(RegistrationStatus),
});

// Type exports
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type GetEventsQuery = z.infer<typeof getEventsQuerySchema>;
export type RegisterForEventInput = z.infer<typeof registerForEventSchema>;
export type UpdateRegistrationInput = z.infer<typeof updateRegistrationSchema>;
