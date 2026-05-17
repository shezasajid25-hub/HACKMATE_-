import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { signInSchema } from "@/lib/validations/auth";
import { formatErrorResponse, successResponse, UnauthorizedError } from "@/lib/api-error";
import { rateLimiters } from "@/lib/rate-limit";

/**
 * POST /api/auth/signin
 * Sign in an existing user
 *
 * @body email - User's email address
 * @body password - User's password
 *
 * @returns User data and session information
 */
export async function POST(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.auth(async (request: NextRequest, _context: { params?: unknown }) => {
    try {
      const body = await request.json();

      // Validate request body
      const validatedData = signInSchema.parse(body);

      const supabase = await createClient();

      // Sign in with Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email: validatedData.email,
        password: validatedData.password,
      });

      if (error) {
        throw new UnauthorizedError("Invalid email or password");
      }

      if (!data.user || !data.session) {
        throw new UnauthorizedError("Authentication failed");
      }

      return successResponse({
        user: {
          id: data.user.id,
          email: data.user.email,
          user_metadata: data.user.user_metadata,
        },
        session: {
          access_token: data.session.access_token,
          expires_at: data.session.expires_at,
        },
      });
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}
