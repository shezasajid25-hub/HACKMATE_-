import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { projectCommentSchema } from "@/lib/validations/project";
import { UnauthorizedError, NotFoundError, formatErrorResponse } from "@/lib/api-error";
import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/projects/[projectId]/comments
 * Get all comments for a project
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  try {
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { projectId } = resolvedParams as { projectId?: string };
    if (!projectId) throw new NotFoundError("Missing projectId");
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    // Check if project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });

    if (!project) {
      throw new NotFoundError("Project not found");
    }

    // Get comments with pagination
    const [comments, total] = await Promise.all([
      prisma.projectComment.findMany({
        where: { projectId },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
      }),
      prisma.projectComment.count({ where: { projectId } }),
    ]);

    return NextResponse.json({
      comments,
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
 * POST /api/projects/[projectId]/comments
 * Add a comment to a project
 */
export async function POST(request: NextRequest, context: { params?: unknown }) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      throw new UnauthorizedError();
    }

    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { projectId } = resolvedParams as { projectId?: string };
    if (!projectId) throw new NotFoundError("Missing projectId");
    const body = await request.json();
    const validatedData = projectCommentSchema.parse(body);

    // Check if project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });

    if (!project) {
      throw new NotFoundError("Project not found");
    }

    // Create comment and increment count
    const [comment] = await prisma.$transaction([
      prisma.projectComment.create({
        data: {
          projectId,
          userId: user.id,
          content: validatedData.content,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
      }),
      prisma.project.update({
        where: { id: projectId },
        data: { commentCount: { increment: 1 } },
      }),
    ]);

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
