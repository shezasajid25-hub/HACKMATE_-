import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateProjectSchema } from "@/lib/validations/project";
import {
  UnauthorizedError,
  NotFoundError,
  ForbiddenError,
  formatErrorResponse,
} from "@/lib/api-error";
import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/projects/[projectId]
 * Get a single project by ID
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

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
            email: true,
            bio: true,
            githubUrl: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
            description: true,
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
        },
        likes: {
          select: {
            userId: true,
            createdAt: true,
          },
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundError("Project not found");
    }

    // Increment view count
    await prisma.project.update({
      where: { id: projectId },
      data: { viewCount: { increment: 1 } },
    });

    return NextResponse.json(project);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * PUT /api/projects/[projectId]
 * Update a project
 */
export async function PUT(request: NextRequest, context: { params?: unknown }) {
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
    const validatedData = updateProjectSchema.parse({ ...body, id: projectId });

    // Check if project exists and user owns it
    const existingProject = await prisma.project.findUnique({
      where: { id: projectId },
      select: { userId: true, teamId: true },
    });

    if (!existingProject) {
      throw new NotFoundError("Project not found");
    }

    // Check if user is the owner or a team member
    let canEdit = existingProject.userId === user.id;

    if (!canEdit && existingProject.teamId) {
      const teamMember = await prisma.teamMember.findFirst({
        where: {
          teamId: existingProject.teamId,
          userId: user.id,
        },
      });
      canEdit = !!teamMember;
    }

    if (!canEdit) {
      throw new ForbiddenError("You do not have permission to edit this project");
    }

    // Update project
    const { id: _id, ...updateData } = validatedData;
    const updatedProject = await prisma.project.update({
      where: { id: projectId },
      data: {
        ...updateData,
        publishedAt: updateData.isPublished && !existingProject ? new Date() : undefined,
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

    return NextResponse.json(updatedProject);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * DELETE /api/projects/[projectId]
 * Delete a project
 */
export async function DELETE(request: NextRequest, context: { params?: unknown }) {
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

    // Check if project exists and user owns it
    const existingProject = await prisma.project.findUnique({
      where: { id: projectId },
      select: { userId: true, teamId: true },
    });

    if (!existingProject) {
      throw new NotFoundError("Project not found");
    }

    // Only the project owner can delete
    if (existingProject.userId !== user.id) {
      throw new ForbiddenError("Only the project owner can delete this project");
    }

    // Delete project (cascade will handle likes and comments)
    await prisma.project.delete({
      where: { id: projectId },
    });

    return NextResponse.json({ message: "Project deleted successfully" });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
