import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { signUpSchema } from "@/lib/validations/auth";
import { formatErrorResponse, successResponse, BadRequestError } from "@/lib/api-error";
import { prisma } from "@/lib/prisma";
import { rateLimiters } from "@/lib/rate-limit";

/**
 * POST /api/auth/signup
 * Create a new user account
 *
 * @body email - User's email address
 * @body password - User's password (min 8 characters)
 * @body name - User's display name (optional)
 *
 * @returns User data and session information
 */
export async function POST(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.auth(async (request: NextRequest, _context: { params?: unknown }) => {
    try {
      const body = await request.json();

      // Validate request body
      const validatedData = signUpSchema.parse(body);

      const supabase = await createClient();

      // Create user in Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: validatedData.email,
        password: validatedData.password,
        options: {
          data: {
            name: validatedData.name,
          },
        },
      });

      if (authError) {
        throw new BadRequestError(authError.message);
      }

      if (!authData.user) {
        throw new BadRequestError("Failed to create user account");
      }

      // Create user profile in database
      const user = await prisma.user.create({
        data: {
          id: authData.user.id,
          email: validatedData.email,
          name: validatedData.name,
        },
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          createdAt: true,
        },
      });

      return successResponse(
        {
          user,
          session: authData.session,
          message: "Account created successfully. Please check your email to verify your account.",
        },
        201
      );
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}
