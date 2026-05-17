import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { formatErrorResponse, successResponse } from "@/lib/api-error";
import { rateLimiters } from "@/lib/rate-limit";
import { z } from "zod";

const addEmailSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
  eventId: z.string().uuid().optional(),
});

/**
 * GET /api/organizations/[organizationId]/emails
 * Get all registered emails for an organization
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.api(async (request: NextRequest, context: { params?: unknown }) => {
    try {
      await requireAuth();
      const params = context?.params;
      const resolvedParams =
        params && typeof (params as { then?: () => void }).then === "function"
          ? await params
          : (params ?? {});
      const { organizationId } = resolvedParams as { organizationId?: string };
      if (!organizationId) {
        return formatErrorResponse(new Error("Missing organizationId"));
      }

      // Verify organization exists
      const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
      });

      if (!organization) {
        return formatErrorResponse(new Error("Organization not found"));
      }

      const emails = await prisma.organizationEmail.findMany({
        where: { organizationId },
        include: {
          event: {
            select: {
              id: true,
              title: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      return successResponse(emails);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}

/**
 * POST /api/organizations/[organizationId]/emails
 * Add a new email to the organization's registered list
 */
export async function POST(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.write(async (request: NextRequest, context: { params?: unknown }) => {
    try {
      await requireAuth();
      const params = context?.params;
      const resolvedParams =
        params && typeof (params as { then?: () => void }).then === "function"
          ? await params
          : (params ?? {});
      const { organizationId } = resolvedParams as { organizationId?: string };
      if (!organizationId) {
        return formatErrorResponse(new Error("Missing organizationId"));
      }

      const body = await request.json();
      const validatedData = addEmailSchema.parse(body);

      // Verify organization exists
      const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
      });

      if (!organization) {
        return formatErrorResponse(new Error("Organization not found"));
      }

      // Check if email already exists for this organization and event
      const existing = await prisma.organizationEmail.findFirst({
        where: {
          organizationId,
          email: validatedData.email,
          eventId: validatedData.eventId || null,
        },
      });

      if (existing) {
        return formatErrorResponse(new Error("Email already registered"));
      }

      const createData: {
        organizationId: string;
        email: string;
        name?: string;
        eventId?: string;
      } = {
        organizationId,
        email: validatedData.email,
        name: validatedData.name,
      };
      if (validatedData.eventId) {
        createData.eventId = validatedData.eventId;
      }

      const email = await prisma.organizationEmail.create({
        data: createData,
        include: {
          event: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });

      return successResponse(email, 201);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}
