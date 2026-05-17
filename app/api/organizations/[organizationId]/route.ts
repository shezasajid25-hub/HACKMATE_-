import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { updateOrganizationSchema } from "@/lib/validations/organization";
import { formatErrorResponse, successResponse } from "@/lib/api-error";
import { rateLimiters } from "@/lib/rate-limit";

/**
 * GET /api/organizations/[organizationId]
 * Get organization details
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.api(async (request: NextRequest, context: { params?: unknown }) => {
    try {
      const params = context?.params;
      const resolvedParams =
        params && typeof (params as { then?: () => void }).then === "function"
          ? await params
          : (params ?? {});
      const { organizationId } = resolvedParams as { organizationId?: string };
      if (!organizationId) {
        return formatErrorResponse(new Error("Missing organizationId"));
      }

      const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
        include: {
          events: {
            select: {
              id: true,
              title: true,
              shortDesc: true,
              startDate: true,
              endDate: true,
              status: true,
              isVirtual: true,
              city: true,
              country: true,
              _count: {
                select: {
                  registrations: true,
                },
              },
            },
            orderBy: {
              startDate: "desc",
            },
          },
        },
      });

      if (!organization) {
        return formatErrorResponse(new Error("Organization not found"));
      }

      return successResponse(organization);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}

/**
 * PATCH /api/organizations/[organizationId]
 * Update organization details
 */
export async function PATCH(request: NextRequest, context: { params?: unknown }) {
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
      const validatedData = updateOrganizationSchema.parse(body);

      const organization = await prisma.organization.update({
        where: { id: organizationId },
        data: validatedData,
        select: {
          id: true,
          name: true,
          type: true,
          email: true,
          website: true,
          description: true,
          logo: true,
          contactName: true,
          contactEmail: true,
          contactPhone: true,
          address: true,
          city: true,
          country: true,
          isVerified: true,
          updatedAt: true,
        },
      });

      return successResponse(organization);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}

/**
 * DELETE /api/organizations/[organizationId]
 * Delete an organization
 */
export async function DELETE(request: NextRequest, context: { params?: unknown }) {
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

      await prisma.organization.delete({
        where: { id: organizationId },
      });

      return successResponse({ message: "Organization deleted successfully" });
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}
