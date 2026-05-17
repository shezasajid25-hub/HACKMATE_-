import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createProjectSchema, projectQuerySchema } from "@/lib/validations/project";
import { UnauthorizedError, formatErrorResponse } from "@/lib/api-error";
import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/projects
 * Get all projects with filtering and pagination
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = projectQuerySchema.parse(Object.fromEntries(searchParams));

    const {
      page,
      limit,
      search,
      techStack,
      tags,
      teamId,
      userId,
      eventId,
      isPublished,
      isFeatured,
      sortBy,
      sortOrder,
    } = query;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.ProjectWhereInput = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { shortDesc: { contains: search, mode: "insensitive" } },
      ];
    }

    if (techStack) {
      const techArray = techStack.split(",").map((t) => t.trim());
      where.techStack = { hasSome: techArray };
    }

    if (tags) {
      const tagsArray = tags.split(",").map((t) => t.trim());
      where.tags = { hasSome: tagsArray };
    }

    if (teamId) where.teamId = teamId;
    if (userId) where.userId = userId;
    if (eventId) where.eventId = eventId;
    if (isPublished !== undefined) where.isPublished = isPublished;
    if (isFeatured !== undefined) where.isFeatured = isFeatured;

    // Get projects with pagination
    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatar: true,
              email: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.project.count({ where }),
    ]);

    return NextResponse.json({
      projects,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * POST /api/projects
 * Create a new project
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      throw new UnauthorizedError();
    }

    const body = await request.json();
    const validatedData = createProjectSchema.parse(body);

    // Create project
    const project = await prisma.project.create({
      data: {
        ...validatedData,
        userId: user.id,
        publishedAt: validatedData.isPublished ? new Date() : null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
            email: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
