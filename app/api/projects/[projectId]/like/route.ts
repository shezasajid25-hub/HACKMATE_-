import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { UnauthorizedError, NotFoundError, formatErrorResponse } from "@/lib/api-error";
import { createClient } from "@/lib/supabase/server";

/**
 * POST /api/projects/[projectId]/like
 * Like a project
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

    // Check if project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });

    if (!project) {
      throw new NotFoundError("Project not found");
    }

    // Check if already liked
    const existingLike = await prisma.projectLike.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId: user.id,
        },
      },
    });

    if (existingLike) {
      return NextResponse.json({ message: "Already liked", liked: true });
    }

    // Create like and increment count
    await prisma.$transaction([
      prisma.projectLike.create({
        data: {
          projectId,
          userId: user.id,
        },
      }),
      prisma.project.update({
        where: { id: projectId },
        data: { likeCount: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({ message: "Project liked", liked: true }, { status: 201 });
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * DELETE /api/projects/[projectId]/like
 * Unlike a project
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

    // Check if like exists
    const existingLike = await prisma.projectLike.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId: user.id,
        },
      },
    });

    if (!existingLike) {
      return NextResponse.json({ message: "Not liked", liked: false });
    }

    // Delete like and decrement count
    await prisma.$transaction([
      prisma.projectLike.delete({
        where: {
          projectId_userId: {
            projectId,
            userId: user.id,
          },
        },
      }),
      prisma.project.update({
        where: { id: projectId },
        data: { likeCount: { decrement: 1 } },
      }),
    ]);

    return NextResponse.json({ message: "Project unliked", liked: false });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
