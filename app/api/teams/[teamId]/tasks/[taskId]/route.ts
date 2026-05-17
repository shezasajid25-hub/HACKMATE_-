import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import {
  formatErrorResponse,
  successResponse,
  NotFoundError,
  ForbiddenError,
} from "@/lib/api-error";
import { z } from "zod";

const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  assignedToId: z.string().uuid().nullable().optional(),
  status: z.string().optional(),
  priority: z.string().optional(),
  dueDate: z.string().datetime().nullable().optional(),
});

/**
 * PATCH /api/teams/[teamId]/tasks/[taskId]
 * Update a task
 *
 * @param teamId - Team ID
 * @param taskId - Task ID
 * @body Task fields to update
 * @returns Updated task
 */
export async function PATCH(request: NextRequest, context: { params?: unknown }) {
  try {
    const userId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { teamId, taskId } = resolvedParams as { teamId?: string; taskId?: string };
    if (!teamId || !taskId) return formatErrorResponse(new Error("Missing teamId or taskId"));

    // Check if user is a member of the team
    const member = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    });

    if (!member) {
      throw new ForbiddenError("You are not a member of this team");
    }

    // Get existing task
    const existingTask = await prisma.teamTask.findUnique({
      where: { id: taskId },
    });

    if (!existingTask) {
      throw new NotFoundError("Task not found");
    }

    if (existingTask.teamId !== teamId) {
      throw new ForbiddenError("Task does not belong to this team");
    }

    const body = await request.json();
    const data = updateTaskSchema.parse(body);

    // If assigning to someone, verify they're a team member
    if (data.assignedToId) {
      const assignedMember = await prisma.teamMember.findUnique({
        where: {
          teamId_userId: {
            teamId,
            userId: data.assignedToId,
          },
        },
      });

      if (!assignedMember) {
        throw new NotFoundError("Assigned user is not a member of this team");
      }
    }

    // Update task and create activity
    const updateData: Prisma.TeamTaskUpdateInput = { ...data } as Prisma.TeamTaskUpdateInput;
    if (data.dueDate !== undefined) {
      updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    }
    if (data.status === "COMPLETED" && !existingTask.completedAt) {
      updateData.completedAt = new Date();
    }

    const [updatedTask] = await prisma.$transaction(async (tx) => {
      const task = await tx.teamTask.update({
        where: { id: taskId },
        data: updateData,
        include: {
          assignedTo: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
          createdBy: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
      });

      // Create activity based on what changed
      let activityType = "TASK_CREATED";
      let description = `Task "${task.title}" updated`;

      if (data.status === "COMPLETED") {
        activityType = "TASK_COMPLETED";
        description = `Task "${task.title}" completed`;
      } else if (data.assignedToId && data.assignedToId !== existingTask.assignedToId) {
        activityType = "TASK_ASSIGNED";
        description = `Task "${task.title}" assigned to ${task.assignedTo?.name || "someone"}`;
      }

      await tx.teamActivity.create({
        data: {
          teamId,
          userId,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          activityType: activityType as any,
          description,
          metadata: {
            taskId: task.id,
          },
        },
      });

      // Notify assigned user if changed
      if (
        data.assignedToId &&
        data.assignedToId !== existingTask.assignedToId &&
        data.assignedToId !== userId
      ) {
        await tx.notification.create({
          data: {
            userId: data.assignedToId,
            type: "SYSTEM",
            title: "Task Assigned",
            message: `You have been assigned a task: "${task.title}"`,
            actionUrl: `/teams/${teamId}/tasks/${task.id}`,
          },
        });
      }

      return [task];
    });

    return successResponse(updatedTask);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * DELETE /api/teams/[teamId]/tasks/[taskId]
 * Delete a task
 *
 * @param teamId - Team ID
 * @param taskId - Task ID
 * @returns Success message
 */
export async function DELETE(request: NextRequest, context: { params?: unknown }) {
  try {
    const userId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { teamId, taskId } = resolvedParams as { teamId?: string; taskId?: string };
    if (!teamId || !taskId) return formatErrorResponse(new Error("Missing teamId or taskId"));

    // Check if user is a member of the team
    const member = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    });

    if (!member) {
      throw new ForbiddenError("You are not a member of this team");
    }

    // Get task
    const task = await prisma.teamTask.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundError("Task not found");
    }

    if (task.teamId !== teamId) {
      throw new ForbiddenError("Task does not belong to this team");
    }

    // Only creator or team owner can delete
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      select: { ownerId: true },
    });

    if (task.createdById !== userId && team?.ownerId !== userId) {
      throw new ForbiddenError("Only task creator or team owner can delete tasks");
    }

    await prisma.teamTask.delete({
      where: { id: taskId },
    });

    return successResponse({ message: "Task deleted successfully" });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
