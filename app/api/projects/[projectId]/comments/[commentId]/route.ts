import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateProjectCommentSchema } from "@/lib/validations/project";
import {
  UnauthorizedError,
  NotFoundError,
  ForbiddenError,
  formatErrorResponse,
} from "@/lib/api-error";
import { createClient } from "@/lib/supabase/server";

/**
 * PUT /api/projects/[projectId]/comments/[commentId]
 * Update a comment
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
    const { commentId } = resolvedParams as { commentId?: string };
    if (!commentId) throw new NotFoundError("Missing commentId");
    const body = await request.json();
    const validatedData = updateProjectCommentSchema.parse(body);

    // Check if comment exists and user owns it
    const existingComment = await prisma.projectComment.findUnique({
      where: { id: commentId },
      select: { userId: true },
    });

    if (!existingComment) {
      throw new NotFoundError("Comment not found");
    }

    if (existingComment.userId !== user.id) {
      throw new ForbiddenError("You can only edit your own comments");
    }

    // Update comment
    const updatedComment = await prisma.projectComment.update({
      where: { id: commentId },
      data: {
        content: validatedData.content,
        isEdited: true,
        editedAt: new Date(),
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
    });

    return NextResponse.json(updatedComment);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * DELETE /api/projects/[projectId]/comments/[commentId]
 * Delete a comment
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
    const { projectId, commentId } = resolvedParams as { projectId?: string; commentId?: string };
    if (!projectId || !commentId) throw new NotFoundError("Missing projectId or commentId");

    // Check if comment exists and user owns it
    const existingComment = await prisma.projectComment.findUnique({
      where: { id: commentId },
      select: { userId: true, projectId: true },
    });

    if (!existingComment) {
      throw new NotFoundError("Comment not found");
    }

    if (existingComment.userId !== user.id) {
      throw new ForbiddenError("You can only delete your own comments");
    }

    // Delete comment and decrement count
    await prisma.$transaction([
      prisma.projectComment.delete({
        where: { id: commentId },
      }),
      prisma.project.update({
        where: { id: projectId },
        data: { commentCount: { decrement: 1 } },
      }),
    ]);

    return NextResponse.json({ message: "Comment deleted successfully" });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
