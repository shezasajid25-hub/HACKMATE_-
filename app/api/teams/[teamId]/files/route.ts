import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import {
  formatErrorResponse,
  successResponse,
  ForbiddenError,
  BadRequestError,
} from "@/lib/api-error";
import { z } from "zod";

const createFileSchema = z.object({
  fileName: z.string().min(1, "File name is required"),
  fileUrl: z.string().url("Invalid file URL"),
  fileSize: z.number().int().positive(),
  mimeType: z.string().min(1, "MIME type is required"),
  description: z.string().max(500).optional(),
});

/**
 * GET /api/teams/[teamId]/files
 * Get all files for a team
 *
 * @param teamId - Team ID
 * @returns List of team files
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

    const files = await prisma.teamFile.findMany({
      where: { teamId },
      include: {
        uploadedBy: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        uploadedAt: "desc",
      },
    });

    return successResponse(files);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * POST /api/teams/[teamId]/files
 * Add a file reference to the team
 * Note: This stores file metadata. Actual file upload should be handled separately
 * (e.g., to S3, Supabase Storage, etc.)
 *
 * @param teamId - Team ID
 * @body File metadata
 * @returns Created file record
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
    const data = createFileSchema.parse(body);

    // Check file size limit (50MB)
    const MAX_FILE_SIZE = 50 * 1024 * 1024;
    if (data.fileSize > MAX_FILE_SIZE) {
      throw new BadRequestError("File size exceeds 50MB limit");
    }

    // Create file record and activity in a transaction
    const [file] = await prisma.$transaction(async (tx) => {
      const newFile = await tx.teamFile.create({
        data: {
          ...data,
          teamId,
          uploadedById: userId,
        },
        include: {
          uploadedBy: {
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
          activityType: "FILE_UPLOADED",
          description: `${newFile.uploadedBy.name || "Someone"} uploaded "${newFile.fileName}"`,
          metadata: {
            fileId: newFile.id,
          },
        },
      });

      return [newFile];
    });

    return successResponse(file, 201);
  } catch (error) {
    return formatErrorResponse(error);
  }
}
