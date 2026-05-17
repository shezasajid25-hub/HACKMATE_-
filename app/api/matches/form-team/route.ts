/**
 * Team Formation from Matches API
 * Create teams from connected matches
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import {
  UnauthorizedError,
  NotFoundError,
  BadRequestError,
  formatErrorResponse,
} from "@/lib/api-error";

/**
 * POST /api/matches/form-team
 * Create a team from connected matches
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new UnauthorizedError("Authentication required");
    }

    const body = await request.json();
    const { matchedUserIds, teamName, teamDescription, eventId } = body;

    if (!matchedUserIds || !Array.isArray(matchedUserIds) || matchedUserIds.length === 0) {
      throw new BadRequestError("matchedUserIds array is required");
    }

    if (!teamName) {
      throw new BadRequestError("teamName is required");
    }

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email! },
      select: { id: true, name: true },
    });

    if (!dbUser) {
      throw new NotFoundError("User not found");
    }

    // Verify all matches are connected
    const matches = await prisma.match.findMany({
      where: {
        userId: dbUser.id,
        matchedUserId: { in: matchedUserIds },
        status: "CONNECTED",
      },
    });

    if (matches.length !== matchedUserIds.length) {
      throw new BadRequestError("All users must be connected matches");
    }

    // Get all matched users to extract their skills
    const matchedUsers = await prisma.user.findMany({
      where: { id: { in: matchedUserIds } },
      include: {
        skills: {
          select: {
            skillName: true,
          },
        },
      },
    });

    // Extract unique skills from all team members
    const allSkills = new Set<string>();
    matchedUsers.forEach((user) => {
      user.skills.forEach((skill) => {
        allSkills.add(skill.skillName);
      });
    });

    // Create the team
    const team = await prisma.team.create({
      data: {
        name: teamName,
        description: teamDescription || `Team formed through HackMate matching`,
        ownerId: dbUser.id,
        eventId: eventId || null,
        isLookingForMembers: false,
        maxMembers: matchedUserIds.length + 1, // +1 for the owner
        requiredSkills: Array.from(allSkills),
        members: {
          create: [
            // Add owner as admin
            {
              userId: dbUser.id,
              role: "OWNER",
            },
            // Add matched users as members
            ...matchedUserIds.map((userId: string) => ({
              userId,
              role: "MEMBER" as const,
            })),
          ],
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    // Create notifications for all team members
    await prisma.notification.createMany({
      data: matchedUserIds.map((userId: string) => ({
        userId,
        type: "TEAM_INVITATION" as const,
        title: "You've been added to a team! 🎉",
        message: `${dbUser.name || "Someone"} added you to the team "${teamName}". Start collaborating now!`,
        actionUrl: `/teams/${team.id}`,
      })),
    });

    return NextResponse.json({
      success: true,
      data: team,
      message: "Team created successfully! 🎉",
    });
  } catch (error) {
    console.error("Error forming team:", error);
    return formatErrorResponse(error);
  }
}
