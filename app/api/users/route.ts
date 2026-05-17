import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { getUsersQuerySchema } from "@/lib/validations/user";
import { formatErrorResponse, paginatedResponse } from "@/lib/api-error";

/**
 * GET /api/users
 * Get a list of users with optional filtering and pagination
 *
 * @query page - Page number (default: 1)
 * @query limit - Items per page (default: 20, max: 100)
 * @query search - Search by name or email
 * @query skills - Filter by skills (comma-separated)
 * @query lookingForTeam - Filter by looking for team status
 *
 * @returns Paginated list of users
 */
export async function GET(request: NextRequest) {
  try {
    await requireAuth();

    const { searchParams } = new URL(request.url);
    const query = getUsersQuerySchema.parse(Object.fromEntries(searchParams));

    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.UserWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { email: { contains: query.search, mode: "insensitive" } },
      ];
    }

    if (query.lookingForTeam !== undefined) {
      where.lookingForTeam = query.lookingForTeam;
    }

    if (query.skills) {
      const skills = query.skills.split(",").map((s) => s.trim());
      where.skills = {
        some: {
          skillName: { in: skills },
        },
      };
    }

    // Get total count
    const total = await prisma.user.count({ where });

    // Get users
    const users = await prisma.user.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        bio: true,
        location: true,
        githubUrl: true,
        linkedinUrl: true,
        portfolioUrl: true,
        lookingForTeam: true,
        availableForHire: true,
        createdAt: true,
        skills: {
          select: {
            skillName: true,
            proficiency: true,
            yearsOfExp: true,
          },
        },
        interests: {
          select: {
            interest: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return paginatedResponse(users, page, limit, total);
  } catch (error) {
    return formatErrorResponse(error);
  }
}
