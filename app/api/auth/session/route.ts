import { getSession } from "@/lib/auth-helpers";
import { formatErrorResponse, successResponse } from "@/lib/api-error";

/**
 * GET /api/auth/session
 * Get the current user's session information
 *
 * @returns Current session data or null if not authenticated
 */
export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return successResponse({ session: null, user: null });
    }

    return successResponse({
      session: {
        access_token: session?.access_token,
        expires_at: session?.expires_at,
      },
      user: {
        id: session?.user?.id,
        email: session?.user?.email,
        user_metadata: session?.user?.user_metadata,
      },
    });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
