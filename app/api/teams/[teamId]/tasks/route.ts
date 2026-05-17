import { NextRequest } from "next/server";
import { Prisma, TaskStatus, TaskPriority } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import {
  formatErrorResponse,
  successResponse,
  NotFoundError,
  ForbiddenError,
} from "@/lib/api-error";
import { z } from "zod";

const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(2000).optional(),
  assignedToId: z.string().uuid().optional(),
  status: z.nativeEnum(TaskStatus).default(TaskStatus.TODO),
  priority: z.nativeEnum(TaskPriority).default(TaskPriority.MEDIUM),
  dueDate: z.string().datetime().optional(),
});

/**
 * GET /api/teams/[teamId]/tasks
 * Get all tasks for a team
 *
 * @param teamId - Team ID
 * @query status - Filter by status
 * @query assignedToId - Filter by assigned user
 * @returns List of team tasks
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  try {
    const userId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { teamId } = resolvedParams as { teamId?: string };
    if (!teamId) return formatErrorResponse(new Error("Missing teamId"));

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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const assignedToId = searchParams.get("assignedToId");

    const where: Prisma.TeamTaskWhereInput = { teamId };
    if (status) {
      where.status = status as TaskStatus;
    }
    if (assignedToId) {
      where.assignedToId = assignedToId;
    }

    const tasks = await prisma.teamTask.findMany({
      where,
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
      orderBy: [{ status: "asc" }, { priority: "desc" }, { dueDate: "asc" }],
    });

    return successResponse(tasks);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * POST /api/teams/[teamId]/tasks
 * Create a new task
 *
 * @param teamId - Team ID
 * @body Task data
 * @returns Created task
 */
export async function POST(request: NextRequest, context: { params?: unknown }) {
  try {
    const userId = await requireAuth();
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { teamId } = resolvedParams as { teamId?: string };
    if (!teamId) return formatErrorResponse(new Error("Missing teamId"));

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

    const body = await request.json();
    const data = createTaskSchema.parse(body);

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

    // Create task and activity in a transaction
    const [task] = await prisma.$transaction(async (tx) => {
      const newTask = await tx.teamTask.create({
        data: {
          ...data,
          teamId,
          createdById: userId,
          dueDate: data.dueDate ? new Date(data.dueDate) : null,
        },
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

      // Create activity
      await tx.teamActivity.create({
        data: {
          teamId,
          userId,
          activityType: data.assignedToId ? "TASK_ASSIGNED" : "TASK_CREATED",
          description: data.assignedToId
            ? `Task "${newTask.title}" assigned to ${newTask.assignedTo?.name || "someone"}`
            : `Task "${newTask.title}" created`,
          metadata: {
            taskId: newTask.id,
          },
        },
      });

      // Notify assigned user
      if (data.assignedToId && data.assignedToId !== userId) {
        await tx.notification.create({
          data: {
            userId: data.assignedToId,
            type: "SYSTEM",
            title: "Task Assigned",
            message: `You have been assigned a task: "${newTask.title}"`,
            actionUrl: `/teams/${teamId}/tasks/${newTask.id}`,
          },
        });
      }

      return [newTask];
    });

    return successResponse(task, 201);
  } catch (error) {
    return formatErrorResponse(error);
  }
}
