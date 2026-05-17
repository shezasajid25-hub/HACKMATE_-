import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireOwnership } from "@/lib/auth-helpers";
import { formatErrorResponse, successResponse, BadRequestError } from "@/lib/api-error";
import { triggerEmbeddingUpdate } from "@/lib/embedding-triggers";
import { z } from "zod";

/**
 * Skill validation schemas
 */
const addSkillSchema = z.object({
  skillName: z.string().min(1, "Skill name is required").max(50, "Skill name too long"),
  proficiency: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]),
  yearsOfExp: z.number().int().min(0).max(50).optional(),
});

const updateSkillSchema = addSkillSchema.partial();

const bulkUpdateSkillsSchema = z.object({
  skills: z.array(
    z.object({
      skillName: z.string().min(1).max(50),
      proficiency: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]),
      yearsOfExp: z.number().int().min(0).max(50).optional(),
    })
  ),
});

/**
 * GET /api/users/[userId]/skills
 * Get all skills for a user
 *
 * @param userId - User ID
 * @returns List of user skills
 */
export async function GET(request: NextRequest, context: { params?: unknown }) {
  try {
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { userId } = resolvedParams as { userId?: string };
    if (!userId) return formatErrorResponse(new Error("Missing userId"));
    const skills = await prisma.userSkill.findMany({
      where: { userId: userId },
      orderBy: [{ proficiency: "desc" }, { skillName: "asc" }],
    });

    return successResponse(skills);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * POST /api/users/[userId]/skills
 * Add a new skill to user profile
 *
 * @param userId - User ID
 * @body Skill data
 * @returns Created skill
 */
export async function POST(request: NextRequest, context: { params?: unknown }) {
  try {
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { userId } = resolvedParams as { userId?: string };
    if (!userId) return formatErrorResponse(new Error("Missing userId"));
    await requireOwnership(userId);

    const body = await request.json();
    const validatedData = addSkillSchema.parse(body);

    // Check if skill already exists
    const existingSkill = await prisma.userSkill.findUnique({
      where: {
        userId_skillName: {
          userId: userId,
          skillName: validatedData.skillName,
        },
      },
    });

    if (existingSkill) {
      throw new BadRequestError("You already have this skill. Use PATCH to update it.");
    }

    const skill = await prisma.userSkill.create({
      data: {
        userId: userId,
        ...validatedData,
      },
    });

    // Trigger embedding update in background
    triggerEmbeddingUpdate(userId);

    return successResponse(skill, 201);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * PUT /api/users/[userId]/skills
 * Bulk update/replace all user skills
 *
 * @param userId - User ID
 * @body Array of skills
 * @returns Updated skills list
 */
export async function PUT(request: NextRequest, context: { params?: unknown }) {
  try {
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { userId } = resolvedParams as { userId?: string };
    if (!userId) return formatErrorResponse(new Error("Missing userId"));
    await requireOwnership(userId);

    const body = await request.json();
    const validatedData = bulkUpdateSkillsSchema.parse(body);

    // Use transaction to delete old skills and create new ones
    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // Delete all existing skills
      await tx.userSkill.deleteMany({
        where: { userId: userId },
      });

      // Create new skills
      const skills = await Promise.all(
        validatedData.skills.map((skill) =>
          tx.userSkill.create({
            data: {
              userId: userId,
              ...skill,
            },
          })
        )
      );

      return skills;
    });

    // Trigger embedding update in background
    triggerEmbeddingUpdate(userId);

    return successResponse(result);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * PATCH /api/users/[userId]/skills
 * Update a specific skill
 * Query param: skillName
 *
 * @param userId - User ID
 * @query skillName - Name of skill to update
 * @body Skill updates
 * @returns Updated skill
 */
export async function PATCH(request: NextRequest, context: { params?: unknown }) {
  try {
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { userId } = resolvedParams as { userId?: string };
    if (!userId) return formatErrorResponse(new Error("Missing userId"));
    await requireOwnership(userId);

    const { searchParams } = new URL(request.url);
    const skillName = searchParams.get("skillName");

    if (!skillName) {
      throw new BadRequestError("skillName query parameter is required");
    }

    const body = await request.json();
    const validatedData = updateSkillSchema.parse(body);

    // Check if skill exists
    const existingSkill = await prisma.userSkill.findUnique({
      where: {
        userId_skillName: {
          userId: userId,
          skillName,
        },
      },
    });

    if (!existingSkill) {
      throw new BadRequestError("Skill not found");
    }

    const updatedSkill = await prisma.userSkill.update({
      where: {
        userId_skillName: {
          userId: userId,
          skillName,
        },
      },
      data: validatedData,
    });

    // Trigger embedding update in background
    triggerEmbeddingUpdate(userId);

    return successResponse(updatedSkill);
  } catch (error) {
    return formatErrorResponse(error);
  }
}

/**
 * DELETE /api/users/[userId]/skills
 * Delete a specific skill
 * Query param: skillName
 *
 * @param userId - User ID
 * @query skillName - Name of skill to delete
 * @returns Success message
 */
export async function DELETE(request: NextRequest, context: { params?: unknown }) {
  try {
    const params = context?.params;
    const resolvedParams =
      params && typeof (params as { then?: () => void }).then === "function"
        ? await params
        : (params ?? {});
    const { userId } = resolvedParams as { userId?: string };
    if (!userId) return formatErrorResponse(new Error("Missing userId"));
    await requireOwnership(userId);

    const { searchParams } = new URL(request.url);
    const skillName = searchParams.get("skillName");

    if (!skillName) {
      throw new BadRequestError("skillName query parameter is required");
    }

    await prisma.userSkill.delete({
      where: {
        userId_skillName: {
          userId: userId,
          skillName,
        },
      },
    });

    // Trigger embedding update in background
    triggerEmbeddingUpdate(userId);

    return successResponse({ message: "Skill deleted successfully" });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
