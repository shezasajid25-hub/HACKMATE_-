import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { createTeamSchema, getTeamsQuerySchema } from "@/lib/validations/team";
import { formatErrorResponse, successResponse, paginatedResponse } from "@/lib/api-error";
import { TeamRole } from "@prisma/client";

/**
 * GET /api/teams
 * Get a list of teams with optional filtering and pagination
 *
 * @query page - Page number (default: 1)
 * @query limit - Items per page (default: 20, max: 100)
 * @query search - Search by team name
 * @query eventId - Filter by event
 * @query isLookingForMembers - Filter teams looking for members
 * @query requiredSkills - Filter by required skills (comma-separated)
 *
 * @returns Paginated list of teams
 */
export async function GET(request: NextRequest) {
  try {
    await requireAuth();

    const { searchParams } = new URL(request.url);
    const query = getTeamsQuerySchema.parse(Object.fromEntries(searchParams));

    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.TeamWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { description: { contains: query.search, mode: "insensitive" } },
      ];
    }

    if (query.eventId) {
      where.eventId = query.eventId;
    }

    if (query.isLookingForMembers !== undefined) {
      where.isLookingForMembers = query.isLookingForMembers;
    }

    if (query.requiredSkills) {
      const skills = query.requiredSkills.split(",").map((s) => s.trim());
      where.requiredSkills = { hasSome: skills };
    }

    // Get total count
    const total = await prisma.team.count({ where });

    // Get teams
    const teams = await prisma.team.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        description: true,
        eventId: true,
        ownerId: true,
        isLookingForMembers: true,
        maxMembers: true,
        requiredSkills: true,
        createdAt: true,
        owner: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        event: {
          select: {
            id: true,
            title: true,
            startDate: true,
          },
        },
        _count: {
          select: {
            members: true,
            projects: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return paginatedResponse(teams, page, limit, total);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * POST /api/teams
 * Create a new team
 *
 * @body Team data
 * @returns Created team
 */
export async function POST(request: NextRequest) {
  try {
    const userId = await requireAuth();

    const body = await request.json();
    const validatedData = createTeamSchema.parse(body);

    // Create team and add creator as owner
    const team = await prisma.team.create({
      data: {
        ...validatedData,
        ownerId: userId,
        members: {
          create: {
            userId: userId,
            role: TeamRole.OWNER,
          },
        },
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    return successResponse(team, 201);
  } catch (error) {
    return formatErrorResponse(error);
  }
}
