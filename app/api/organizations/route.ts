import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import {
  createOrganizationSchema,
  getOrganizationsQuerySchema,
} from "@/lib/validations/organization";
import { formatErrorResponse, successResponse, paginatedResponse } from "@/lib/api-error";
import { rateLimiters } from "@/lib/rate-limit";

/**
 * GET /api/organizations
 * Get a list of organizations with optional filtering and pagination
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.api(async (request: NextRequest, _context: { params?: unknown }) => {
    try {
      const { searchParams } = new URL(request.url);
      const query = getOrganizationsQuerySchema.parse(Object.fromEntries(searchParams));

      const page = query.page || 1;
      const limit = Math.min(query.limit || 20, 100);
      const skip = (page - 1) * limit;

      // Build where clause
      const where: Prisma.OrganizationWhereInput = {};

      // Support filtering by authUserId for organization dashboard
      const authUserId = searchParams.get("authUserId");
      if (authUserId) {
        where.authUserId = authUserId;
      }

      if (query.search) {
        where.OR = [
          { name: { contains: query.search, mode: "insensitive" } },
          { description: { contains: query.search, mode: "insensitive" } },
        ];
      }

      if (query.type) {
        where.type = query.type;
      }

      if (query.isVerified !== undefined) {
        where.isVerified = query.isVerified;
      }

      // Get total count
      const total = await prisma.organization.count({ where });

      // Get organizations
      const organizations = await prisma.organization.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          type: true,
          email: true,
          website: true,
          description: true,
          logo: true,
          city: true,
          country: true,
          isVerified: true,
          createdAt: true,
          _count: {
            select: {
              events: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return paginatedResponse(organizations, page, limit, total);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}

/**
 * POST /api/organizations
 * Create a new organization
 */
export async function POST(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.write(async (request: NextRequest, _context: { params?: unknown }) => {
    try {
      // Get authenticated user ID (optional - organizations can be created without auth)
      let authUserId: string | undefined;
      try {
        authUserId = await requireAuth();
      } catch {
        // Allow organization creation without authentication
        // The organization will need to be verified later
        authUserId = undefined;
      }

      const body = await request.json();
      const validatedData = createOrganizationSchema.parse(body);

      // Check if organization with this email already exists
      const existingOrg = await prisma.organization.findUnique({
        where: { email: validatedData.email },
      });

      if (existingOrg) {
        return formatErrorResponse(new Error("Organization with this email already exists"));
      }

      // Add authUserId if available
      const organizationData = {
        ...validatedData,
        authUserId: authUserId || validatedData.authUserId,
      };

      const organization = await prisma.organization.create({
        data: organizationData,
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
          createdAt: true,
        },
      });

      return successResponse(organization, 201);
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}
