import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { formatErrorResponse, successResponse } from "@/lib/api-error";

/**
 * POST /api/auth/signout
 * Sign out the current user and clear their session
 *
 * @returns Success message
 */
export async function POST(_request: NextRequest) {
  try {
    const supabase = await createClient();

    // Sign out from Supabase Auth
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }

    return successResponse({
      message: "Successfully signed out",
    });
  } catch (error) {
    return formatErrorResponse(error);
  }
}
